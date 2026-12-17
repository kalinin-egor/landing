"""kalinin.ai only. Accept cumulative counters via a local systemd socket."""
import collections
import datetime as dt
import json
import os
import re
import socket
import socketserver
import sqlite3
import time
from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs, urlsplit

DB = os.path.join(os.environ.get('STATE_DIRECTORY', '.'), 'views.sqlite3')
ZONE = dt.timezone(dt.timedelta(hours=3))
DIM = ('language', 'device', 'source', 'medium', 'campaign')
REPORT_DIM = DIM + ('page',)
CHAPTERS = 'first-code bottec fastnetwork lukky ispmanager berizaryad generext forbes-young statgram personiqo stormy gpuniq-cloud video-journal gpuniq-api next python ml-course web-course python-sdk pre-seed providers cli media-api ide model-search'.split()
COURSES = '8DVRWJHCFPO9 GGRTJOOWLQYF P69A3BZR73RU N9YMS2ERDVGX 72XEDJR7U9QQ 8NZ9AKN893SC WTZHBYJR3UCY'.split()
DEST = 'gpuniq telegram meeting github youtube x instagram tiktok vc foundersbase wellfound yc pypi itsnew university2035'.split()
EVENTS = set('contact language interview sdk statgram video1 video2 expand photo.berizaryad photo.personiqo'.split())
EVENTS.update('section.'+v for v in 'about journey projects media courses contact'.split())
EVENTS.update('section.'+v for v in ('product','story','roadmap','links'))
EVENTS.update(('page.gpuniq','overview','link_file','resource','use_gpu','use_api','use_tools'))
EVENTS.update('chapter.'+v for v in CHAPTERS)
EVENTS.update(kind+'.'+v for kind in ('cert','verify') for v in COURSES)
EVENTS.update('out.'+v for v in DEST)
EVENTS.update('at.'+p+'.'+v for p in 'hero footer projects media journey case'.split() for v in DEST)
FIELDS = set(DIM) | {'id','seconds','depth','events'}
GOALS = ('out.gpuniq', 'out.telegram', 'out.meeting')
TAG = re.compile('[a-z][a-z0-9_-]{0,39}')
DAY = 86400

def db_open():
    db = sqlite3.connect(DB, timeout=2)
    db.execute('PRAGMA secure_delete=ON')
    db.execute('PRAGMA cache_size=-2048')
    db.execute('PRAGMA max_page_count=65536')
    db.row_factory = sqlite3.Row
    db.executescript("""
    CREATE TABLE IF NOT EXISTS views (
      id TEXT PRIMARY KEY, started INTEGER, seen INTEGER, language TEXT, device TEXT,
      source TEXT, medium TEXT, campaign TEXT, seconds INTEGER, depth INTEGER, events TEXT);
    CREATE INDEX IF NOT EXISTS by_time ON views(started);
    """)
    return db

def valid(item):
    return (
        type(item) is dict and item.keys() == FIELDS
        and type(item['id']) is str and re.fullmatch('[a-f0-9]{24}',item['id'])
        and item['language'] in ('ru','en') and item['device'] in ('mobile','tablet','desktop')
        and all(type(item[k]) is str and (TAG.fullmatch(item[k]) or (k!='source' and item[k]==''))
                for k in ('source','medium','campaign'))
        and type(item['seconds']) is int and 0 <= item['seconds'] <= DAY
        and type(item['depth']) is int and item['depth'] in (0,25,50,75,90,100)
        and type(item['events']) is dict
        and all(k in EVENTS and type(v) is int and 1<=v<=99 for k,v in item['events'].items())
    )

def record(db, item, now):
    if not valid(item):
        return False
    with db:
        prior = db.execute('SELECT * FROM views WHERE id=?',(item['id'],)).fetchone()
        if prior:
            # Late, repeated or reordered network deliveries must not double count.
            counters = collections.Counter(json.loads(prior['events'])) | collections.Counter(item['events'])
            db.execute("""UPDATE views SET seen=?,seconds=max(seconds,?),depth=max(depth,?),
                          events=? WHERE id=?""",
                       (now,item['seconds'],item['depth'],json.dumps(counters),item['id']))
        else:
            db.execute('INSERT INTO views VALUES (?,?,?,?,?,?,?,?,?,?,?)',
                       (item['id'],now,now,*(item[k] for k in DIM),item['seconds'],item['depth'],json.dumps(item['events'])))
    return True

def prune(db, now):
    with db:
        db.execute('DELETE FROM views WHERE started<=?',(now-90*DAY,))

def report(db, query, now):
    days=int(query.get('days','7'))
    if days not in (1,7,30,90):
        raise ValueError()
    today=dt.datetime.fromtimestamp(now,ZONE).replace(hour=0,minute=0,second=0,microsecond=0)
    start=int(today.timestamp())-(days-1)*DAY
    step=3600 if days==1 else DAY
    values = {k:collections.Counter() for k in REPORT_DIM}
    series = [[0,0] for _ in range(24 if days==1 else days)]
    events, reach, scroll = (collections.Counter() for _ in range(3))
    breakdown = {k:collections.defaultdict(lambda:[0,0,0,0,0,0]) for k in REPORT_DIM}
    total=seconds=acting=recent=0
    for row in db.execute('SELECT * FROM views WHERE started>=?',(start,)):
        ev=json.loads(row['events'])
        row=dict(row)
        row['page']='overview' if ev.pop('page.gpuniq',None) else 'home'
        for k in REPORT_DIM:
            values[k][row[k]]+=1
        if any(query.get(k) and row[k]!=query[k] for k in REPORT_DIM):
            continue
        events.update(ev)
        reach.update(ev.keys())
        for depth in (25,50,75,90,100):
            if row['depth']>=depth:
                scroll[str(depth)]+=1
        goals=[int(k in ev) for k in GOALS]
        action=int(any(goals))
        total+=1
        seconds+=row['seconds']
        acting+=action
        recent+=int(row['seen']>=now-60)
        dot=series[min(len(series)-1,(row['started']-start)//step)]
        dot[0]+=1
        dot[1]+=action
        for key in REPORT_DIM:
            bucket=breakdown[key][row[key]]
            for i,n in enumerate((1,action,*goals,row['seconds'])):
                bucket[i]+=n
    return dict(date=today.date().isoformat(),now=now,days=days,views=total,seconds=seconds,
                actions=acting,recent=recent,events=events,reach=reach,scroll=scroll,series=series,
                choices={key:[v for v,_ in counts.most_common(250) if v] for key,counts in values.items()},
                breakdown={k:dict(sorted(d.items(),key=lambda x:-x[1][0])[:250]) for k,d in breakdown.items()})

class Handler(BaseHTTPRequestHandler):
    # Nginx restricts the two routes, buffers bounded bodies and checks the dashboard login.
    def log_message(self,*args):
        pass

    def reply(self, status, obj=None):
        body=b'' if obj is None else json.dumps(obj,separators=(',',':')).encode()
        self.send_response(status)
        self.send_header('Cache-Control','private, no-store')
        self.send_header('Content-Type','application/json')
        self.send_header('X-Robots-Tag','noindex, nofollow')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        if body:
            self.wfile.write(body)

    def do_POST(self):
        try:
            if self.path!='/collect':
                return self.reply(404)
            size=int(self.headers.get('Content-Length','0'))
            if not 1<=size<=4096:
                return self.reply(413)
            ok=record(self.server.db,json.loads(self.rfile.read(size)),int(time.time()))
            return self.reply(204 if ok else 400)
        except (ValueError,TypeError,OverflowError,RecursionError):
            return self.reply(400)
        except sqlite3.Error:
            return self.reply(503)

    def do_GET(self):
        try:
            parsed=urlsplit(self.path)
            if parsed.path!='/report':
                return self.reply(404)
            q={k:v[0] for k,v in parse_qs(parsed.query,max_num_fields=8).items()}
            return self.reply(200,report(self.server.db,q,int(time.time())))
        except (ValueError,TypeError):
            return self.reply(400)
        except sqlite3.Error:
            return self.reply(503)

class Server(socketserver.UnixStreamServer):
    last_cleanup=0
    def get_request(self):
        conn,addr=super().get_request()
        conn.settimeout(4)
        return conn,addr
    def service_actions(self):
        now=int(time.time())
        if now-self.last_cleanup>3600:
            prune(self.db,now)
            self.last_cleanup=now

if __name__=='__main__':
    if os.environ.get('LISTEN_FDS')!='1':
        raise SystemExit('Run through kalinin-insights.socket')
    with Server(None,Handler,bind_and_activate=False) as server:
        server.socket.close()
        server.socket=socket.socket(fileno=3)
        server.db=db_open()
        server.serve_forever(poll_interval=5)

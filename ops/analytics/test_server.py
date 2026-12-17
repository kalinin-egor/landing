"""Run from the repository root with python3 -B ops/analytics/test_server.py."""
import unittest
import server as app


class TestInsights(unittest.TestCase):
    def setUp(self):
        app.DB = ':memory:'
        self.db = app.db_open()
        self.addCleanup(self.db.close)
        self.now = 20000 * app.DAY - 3 * 3600 + 45
        self.page = dict(id='a'*24,language='ru',device='mobile',source='telegram',
                         medium='social',campaign='profile',seconds=18,depth=75,
                         events={'out.telegram':3,'out.gpuniq':1,'out.meeting':1})

    def test_replay(self):
        for p in (self.page, self.page, dict(self.page,source='another',seconds=0,depth=0,events={'out.telegram':1})):
            self.assertTrue(app.record(self.db,p,self.now))
        r = app.report(self.db,{},self.now)
        self.assertEqual((r['views'],r['actions'],r['seconds']), (1,1,18))
        self.assertEqual(r['events']['out.telegram'],3)
        self.assertEqual(r['reach']['out.telegram'],1)
        self.assertEqual(r['breakdown']['source'],{'telegram':[1,1,1,1,1,18]})
        self.assertEqual(r['scroll'],{'25':1,'50':1,'75':1})

    def test_page_filter(self):
        app.record(self.db,self.page,self.now)
        app.record(self.db,dict(self.page,id='b'*24,events={'page.gpuniq':1,'section.product':1,'at.case.gpuniq':1}),self.now)
        self.assertEqual(app.report(self.db,{'page':'home'},self.now)['views'],1)
        r=app.report(self.db,{'page':'overview'},self.now)
        self.assertEqual(r['views'],1)
        self.assertEqual(r['events'],{'section.product':1,'at.case.gpuniq':1})
        self.assertEqual(app.report(self.db,{},self.now)['views'],2)

    def test_fastnetwork(self):
        events={'chapter.fastnetwork':1,'out.university2035':1,'at.journey.university2035':1}
        self.assertTrue(app.record(self.db,dict(self.page,events=events),self.now))
        self.assertEqual(app.report(self.db,{},self.now)['events'],events)

    def test_schema(self):
        for change in (dict(id='bad'), dict(email='x'),dict(source='https://example.org'),
                       dict(medium='x@x.org'),dict(seconds=True),dict(depth=99),
                       dict(events={'out.unknown':3}),dict(events={'language':-1}),
                       dict(campaign='=formula'),dict(events={'contact':100})):
            self.assertFalse(app.record(self.db,dict(self.page,**change),self.now))
        self.assertEqual(app.report(self.db,{},self.now)['views'],0)
        with self.assertRaises(ValueError):
            app.report(self.db,{'days':'365'},self.now)

    def test_filter_and_retention(self):
        app.record(self.db,self.page,self.now-60)
        app.record(self.db,dict(self.page,id='b'*24,source='direct',events={}),self.now)
        today=app.report(self.db,{'days':'1'},self.now)
        self.assertEqual(today['series'][0],[1,0])
        self.assertEqual(today['views'],1)
        self.assertEqual(app.report(self.db,{},self.now)['views'],2)
        self.assertEqual(app.report(self.db,{'source':'telegram','device':'mobile'},self.now)['views'],1)
        self.assertEqual(app.report(self.db,{'campaign':'profile','language':'en'},self.now)['views'],0)
        app.prune(self.db,self.now-60+90*app.DAY)
        self.assertEqual(self.db.execute('SELECT COUNT(*) FROM views').fetchone()[0],1)


if __name__=='__main__':
    unittest.main()

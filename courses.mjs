// Course certificates only. The public identifier on the certificate links to Coursera.
export function completedCourses(ru) {
  const items = [
    ['8DVRWJHCFPO9','2026-08-30','Getting Started with Front-End and Web Development',['IBM']],
    ['GGRTJOOWLQYF','2024-08-01','Programming with JavaScript',['Meta']],
    ['P69A3BZR73RU','2024-07-28','Introduction to Front-End Development',['Meta']],
    ['N9YMS2ERDVGX','2022-09-25','Supervised Machine Learning: Regression and Classification',['DeepLearning.AI','Stanford Online']],
    ['72XEDJR7U9QQ','2022-02-25','Погружение в Python',
      [ru?'МФТИ':'MIPT','VK','E-Learning Development Fund'],'Diving into Python'],
    ['8NZ9AKN893SC','2022-02-22','Agile и Scrum в работе над проектами и продуктами',
      [ru?'Томский государственный университет':'Tomsk State University','ScrumTrek','E-Learning Development Fund'],'Agile and Scrum for Projects and Products'],
    ['WTZHBYJR3UCY','2021-08-10','Crash Course on Python',['Google']]
  ];
  return items.map(([id,date,name,partners,translation])=>({
    id,date,name,partners,title:(!ru && translation) || name,
    lang:translation?'ru':'en',url:'https://www.coursera.org/account/accomplishments/verify/'+id
  }));
}

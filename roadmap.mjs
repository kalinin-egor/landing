// Dates for early versions come from the API changelog. The platform's own
// release log dates the marketplace opening separately. Documentation dates
// describe publication, not the first availability of the underlying model.
export function milestones(t) {
 const news=['https://gpuniq.com/updates',t('Platform updates','Обновления платформы')];
 const docs=(path,name)=>['https://docs.gpuniq.com/'+path,name];
 const log=docs('changelog',t('Release notes','Журнал версий'));
 const gpu=t('Compute','Вычисления'),tools=t('Developer tools','Инструменты'),team=t('Company','Компания'),api='API';
 return [
 ['2025-05-01',gpu,t('The first version on record','Первая версия в документации'),
  t('Our changelog starts with v0.1.0. It lists a rental dashboard, SSH access and a REST API for automating work with a machine.','В журнале версий первая запись относится к v0.1.0. В ней описаны личный кабинет, подключение по SSH и REST API для автоматизации аренды.'),log],
 ['2025-07-19',gpu,t('Platform launch','Запуск платформы'),
  t('The platform launch appears in our release log on July 19. Two days later we opened the marketplace so developers could compare offers and rent a specific machine.','В журнале платформы запуск отмечен 19 июля. Через два дня мы открыли маркетплейс, где разработчик мог сравнить предложения и арендовать конкретную машину.'),news],
 ['2025-08-24',tools,t('A ready-to-use environment','Готовое окружение'),
  t('We added Docker templates for PyTorch, TensorFlow and Jupyter. A developer could pick a familiar environment before starting a rental.','Мы добавили шаблоны Docker для PyTorch, TensorFlow и Jupyter. Разработчик мог выбрать привычное окружение ещё до запуска машины.'),news],
 ['2025-09-28',gpu,t('A second choice if an offer disappears','Запасной вариант при аренде'),
  t('Sometimes another user rented a GPU just as a developer selected it. The platform learned to retry the request and look for a suitable alternative.','Пока разработчик выбирал параметры, нужную карту мог занять другой пользователь. Мы добавили повторную попытку запуска и автоматический поиск подходящей замены.'),news],
 ['2025-10-06',tools,t('The first Python package','Первый Python-пакет'),
  t('I published GPUniq 0.1.0 on PyPI. It gave us a way to ship updates to developers who managed rentals from their own code.','Я опубликовал GPUniq 0.1.0 на PyPI. Разработчики получили библиотеку для работы с облаком из своего кода, а мы — способ доставлять им обновления.'),['https://pypi.org/project/GPUniq/0.1.0/','PyPI']],
 ['2025-11-05',team,t('My first day on camera','Первый день с камерой'),
  t('I filmed a working day at 19. In a second episode I spoke about the product, my experience at a YC company and what I learned from publishing the first video.','В 19 лет я снял свой рабочий день. Во втором выпуске рассказал о продукте, работе в стартапе из Y Combinator и первых результатах на YouTube.'),['https://www.youtube.com/watch?v=yPlG6jLfzfc',t('First episode','Первый выпуск')],['https://www.youtube.com/watch?v=UI2O59Lk1j8',t('Second episode','Второй выпуск')]],
 ['2025-12-02',team,t('Our first funding round','Первые инвестиции'),
  t('We raised $25,000 in a pre-seed round. In November I had still been filming what it was like to build GPUniq without outside investment.','Мы привлекли 25 тысяч долларов на этапе pre-seed. Ещё в ноябре я снимал видео о том, как мы строим GPUniq без внешних инвестиций.'),['https://wellfound.com/company/gpuniq/funding','Wellfound'],['https://gpuniq.com/about',t('About GPUniq','О компании')]],
 ['2025-12-10',gpu,t('GPU Burst for batch jobs','GPU Burst для пакетных задач'),
  t('A developer can request a batch of GPUs and list acceptable substitutes. One use case is running inference over a large dataset.','В одном запросе можно указать, сколько GPU нужно для пакетной задачи и какие карты подойдут на замену. Так можно параллельно обработать большой набор данных.'),news,docs('gpu-burst','GPU Burst')],
 ['2025-12-20',gpu,t('A disk that outlives a rental','Диски, которые остаются после аренды'),
  t('Persistent volumes let a team keep datasets, weights and training checkpoints between sessions. The next machine can use the same files.','На постоянном диске можно оставить датасеты, веса и контрольные точки. При следующем запуске эти файлы можно подключить к другой машине.'),news,docs('volumes',t('Storage','Хранение данных'))],
 ['2026-01-08',team,t('The early product in screenshots','Продукт на первых скриншотах'),
  t('I published a guide on vc.ru. It shows the marketplace, AI Chat and GPU Burst as they looked at the start of the year.','Я опубликовал на vc.ru разбор аренды GPU. По скриншотам можно увидеть, как в начале года выглядели маркетплейс, чат с моделями и GPU Burst.'),['https://vc.ru/services/2681287-gpuniq-arenda-gpu-uskorenie-proektov','vc.ru']],
 ['2026-01-27',gpu,t('Many providers, one catalog','Единый каталог поставщиков'),
  t('We brought offers from different clouds into a common format. In February we added a separate disk price so customers could compare the full cost before renting.','Мы привели предложения разных облаков к общему формату. В феврале отдельно показали цену диска, чтобы до аренды можно было сравнить полную стоимость машины.'),news],
 ['2026-02-21',tools,t('Separate API keys for automation','Отдельные ключи для автоматизации'),
  t('A team could issue a key with limited permissions to a deployment pipeline. That month we also released version two of the Python SDK for managing instances.','Команды смогли выдавать ключи с ограниченными правами для автоматического развёртывания. В феврале мы также выпустили вторую версию Python SDK для управления инстансами.'),news,docs('sdk','Python SDK')],
 ['2026-03-11',tools,t('Jupyter in the browser','Jupyter в браузере'),
  t('We put a Jupyter link on the instance page. The server’s port and a session-specific login link were ready when the notebook opened.','В карточке инстанса появилась ссылка на Jupyter. При открытии ноутбука сервис сам определял порт и готовил ссылку для входа в конкретный сеанс.'),news],
 ['2026-03-14',gpu,t('Service recovery in Dex Cloud','Перезапуск сервисов в Dex Cloud'),
  t('We added health checks and automatic recovery for services. Restarting a service solves only part of the problem. Training also needs the model and optimizer state from a checkpoint.','Мы добавили проверку состояния и автоматическое восстановление сервисов. У обучения есть ещё одна задача. После перезапуска нужно загрузить веса модели и состояние оптимизатора из контрольной точки.'),news],
 ['2026-03-29',tools,t('Managing a rental from the terminal','Управление из терминала'),
  t('We documented a shorter path from the command line to the GPU. The gg orders command lists rentals and gg open makes the SSH connection.','В утилите gg две команды ведут от списка арендованных машин к рабочей сессии. Команда gg orders показывает аренды, а gg open открывает SSH-подключение.'),news,docs('cli-client','CLI')],
 ['2026-04-05',gpu,t('The marketplace opens to guests','Поиск GPU без регистрации'),
  t('People could browse the marketplace before creating an account. We also put the rental form next to the selected offer so the search results stayed in view.','Мы открыли просмотр маркетплейса без регистрации. Форму аренды разместили рядом с предложением, чтобы при выборе конфигурации результаты поиска оставались перед глазами.'),news,['https://gpuniq.com/search',t('Marketplace','Маркетплейс')]],
 ['2026-04-21',api,t('Text and images through one API','Тексты и изображения через один API'),
  t('We documented an OpenAI-compatible chat endpoint and image generation. Teams could try models against the same prompt and supply a reference image for an edit.','Мы описали совместимый с OpenAI интерфейс чата и генерацию изображений. Можно было сравнить модели на одном запросе и передать фотографию для редактирования.'),log,docs('llm/openai-compat',t('Compatibility','Совместимость'))],
 ['2026-05-14',api,t('A second route for video','Запасной маршрут для видео'),
  t('We added another provider for Kling jobs. A week later we brought the same job-ID workflow to long image generations so the client could reconnect to check progress.','Мы подключили запасного поставщика для видеозадач Kling. В том же месяце длительные генерации изображений получили номер задачи, по которому клиент мог вернуться за результатом.'),log,docs('llm/video',t('Video API','Видео по API'))],
 ['2026-07-08',api,t('Restoring existing media','Восстановление фото и видео'),
  t('We integrated Topaz tools for photo restoration, noise reduction and video upscaling. The input could be a file that the customer had already shot.','Мы подключили инструменты Topaz для восстановления фотографий, удаления шума и увеличения разрешения видео. На вход можно было передать собственный отснятый материал.'),log,docs('llm/topaz','Topaz')],
 ['2026-08-23',tools,t('An extension for VS Code and Cursor','Расширение для VS Code и Cursor'),
  t('The extension finds model calls in a project and shows the code changes and estimated costs before the developer applies them.','Расширение находит вызовы моделей в проекте. Перед переходом разработчик видит предлагаемые изменения кода и оценку расходов.'),['https://open-vsx.org/extension/GPUniq/gpuniq','Open VSX'],['https://github.com/GPUniq/IDE-extension','GitHub']],
 ['2026-09-30',api,t('From a draft to the final video','От черновика до готового ролика'),
  t('For Seedance 2.5 a developer could review a 480p draft and then request a 1080p final. This made it easier to choose a take before paying for a full render.','Для Seedance 2.5 появилась возможность посмотреть черновик в 480p, выбрать подходящий дубль и запросить финальную версию в 1080p.'),log],
 ['2026-10-11',api,t('Better search inside an app','Поиск внутри приложения'),
  t('Embedding models retrieve passages by meaning. A reranker sorts the shortlist by relevance to the user’s question. We added both operations to our compatible API.','Эмбеддинги помогают найти фрагменты текста по смыслу. Повторное ранжирование расставляет их по тому, насколько точно они отвечают на вопрос. Мы добавили оба шага в API.'),log,docs('llm/embeddings',t('Search API','Поисковый API'))],
 ['2026-10-26',api,t('The cost of each response','Расходы на каждый запрос'),
  t('A paid response can include its ruble cost alongside the dollar amount. That makes it possible to show the cost of a particular action directly inside an application.','В ответе на платный запрос появилась стоимость в рублях рядом с суммой в долларах. Теперь приложение может сразу показать пользователю, во сколько обошлось конкретное действие.'),log],
 ['2026-11-27',api,t('Reading the final receipt','Как читать итоговое списание'),
  t('We updated our pricing guide to explain which fields to read for a paid request and when the final charge appears for an asynchronous job.','В руководстве по тарифам разобрали, из каких полей брать сумму списания и когда появляется итоговая цена асинхронной задачи.'),docs('llm/models',t('Pricing guide','Модели и цены'))],
 ['2026-12-11',api,t('Video with reference material','Видео по референсам'),
  t('We published examples for HappyWan video jobs. The guide covers which reference files to send and how to account for the price of the input alongside the generated result.','Мы опубликовали примеры видеозадач HappyWan. Разобрали, какие файлы можно передавать как референсы и как учитывать их стоимость отдельно от цены готового видео.'),docs('llm/video',t('Video guide','Руководство по видео'))]
 ];
}

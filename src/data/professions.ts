import type { FieldId, Lang } from '../types';

type Text = Record<Lang, string>;
type List = Record<Lang, string[]>;

/**
 * How the "things you did" step is framed for a field:
 * projects (with code links), work samples, or achievements.
 */
export type Framing = 'projects' | 'work' | 'highlights';

export interface Profession {
  id: FieldId;
  name: Text;
  roles: List;
  skills: List;
  framing: Framing;
  /** Example entry for the projects / work / highlights step */
  example: { title: Text; where: Text; description: Text };
  /** Example bio for the about step */
  bio: Text;
}

export const PROFESSIONS: Profession[] = [
  {
    id: 'tech',
    name: { en: 'Tech & IT', bg: 'IT и технологии' },
    framing: 'projects',
    roles: {
      en: ['Frontend Developer', 'Backend Developer', 'Full-Stack Developer', 'Software Engineer', 'Web Developer',
        'Mobile Developer', 'Game Developer', 'UI/UX Designer', 'DevOps Engineer', 'Data Scientist', 'QA Engineer',
        'Data Analyst', 'IT Support Specialist', 'System Administrator', 'Cybersecurity Specialist'],
      bg: ['Frontend разработчик', 'Backend разработчик', 'Full-Stack разработчик', 'Софтуерен инженер', 'Уеб разработчик',
        'Мобилен разработчик', 'Разработчик на игри', 'UI/UX дизайнер', 'DevOps инженер', 'Data Scientist', 'QA инженер',
        'Анализатор на данни', 'IT поддръжка', 'Системен администратор', 'Специалист по киберсигурност'],
    },
    skills: {
      en: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Vue.js', 'Node.js', 'Python', 'Java', 'C#', 'C++', 'Go', 'PHP',
        'HTML', 'CSS', 'Tailwind CSS', 'SQL', 'PostgreSQL', 'MongoDB', 'Docker', 'AWS', 'Git', 'Linux', 'Figma', 'Unity'],
      bg: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Vue.js', 'Node.js', 'Python', 'Java', 'C#', 'C++', 'Go', 'PHP',
        'HTML', 'CSS', 'Tailwind CSS', 'SQL', 'PostgreSQL', 'MongoDB', 'Docker', 'AWS', 'Git', 'Linux', 'Figma', 'Unity'],
    },
    example: {
      title: { en: 'Task Manager', bg: 'Списък със задачи' },
      where: { en: 'React, TypeScript, Supabase', bg: 'React, TypeScript, Supabase' },
      description: { en: 'A shared task board with drag and drop and due dates.', bg: 'Обща дъска за задачи с влачене и крайни срокове.' },
    },
    bio: {
      en: 'I build fast, accessible web apps and care about the details people notice.',
      bg: 'Правя бързи и достъпни уеб приложения и обръщам внимание на детайлите.',
    },
  },
  {
    id: 'hospitality',
    name: { en: 'Restaurants & hotels', bg: 'Ресторанти и хотели' },
    framing: 'highlights',
    roles: {
      en: ['Waiter', 'Bartender', 'Barista', 'Chef', 'Cook', 'Kitchen assistant', 'Pastry chef', 'Pizza maker',
        'Hotel receptionist', 'Housekeeper', 'Restaurant manager', 'Sommelier', 'Dishwasher', 'Host'],
      bg: ['Сервитьор', 'Барман', 'Бариста', 'Готвач', 'Помощник-готвач', 'Кухненски работник', 'Сладкар', 'Пицар',
        'Рецепционист', 'Камериер', 'Управител на ресторант', 'Сомелиер', 'Работник в миялно', 'Хостеса'],
    },
    skills: {
      en: ['Customer service', 'Working under pressure', 'Taking orders', 'POS systems', 'Cash handling', 'Wine knowledge',
        'Cocktails', 'Coffee making', 'Food safety (HACCP)', 'Table setting', 'Event service', 'Upselling', 'Hygiene standards'],
      bg: ['Обслужване на клиенти', 'Работа под напрежение', 'Приемане на поръчки', 'POS системи', 'Работа с каса', 'Познаване на вина',
        'Коктейли', 'Приготвяне на кафе', 'Безопасност на храните (HACCP)', 'Подреждане на маси', 'Обслужване на събития',
        'Допълнителни продажби', 'Хигиенни стандарти'],
    },
    example: {
      title: { en: 'Served a 200-guest wedding', bg: 'Обслужих сватба за 200 гости' },
      where: { en: 'Hotel Marinela, Sofia', bg: 'Хотел „Маринела“, София' },
      description: { en: 'Led a team of six waiters through a ten-hour event.', bg: 'Водих екип от шестима сервитьори по време на десетчасово събитие.' },
    },
    bio: {
      en: 'I love working with people and keeping service fast and friendly, even on the busiest nights.',
      bg: 'Обичам работата с хора и държа обслужването да е бързо и усмихнато дори в най-натоварените вечери.',
    },
  },
  {
    id: 'transport',
    name: { en: 'Delivery & transport', bg: 'Доставки и транспорт' },
    framing: 'highlights',
    roles: {
      en: ['Delivery driver', 'Courier', 'Food delivery rider', 'Truck driver', 'Van driver', 'Taxi driver', 'Bus driver',
        'Warehouse worker', 'Forklift operator', 'Dispatcher', 'Logistics coordinator'],
      bg: ['Шофьор-доставчик', 'Куриер', 'Доставчик на храна', 'Шофьор на камион', 'Шофьор на бус', 'Таксиметров шофьор',
        'Шофьор на автобус', 'Складов работник', 'Мотокарист', 'Диспечер', 'Логистик'],
    },
    skills: {
      en: ['Driving licence B', 'Driving licence C', 'Driving licence CE', 'Route planning', 'Navigation apps', 'On-time delivery',
        'Customer service', 'Loading and unloading', 'Cash on delivery', 'Vehicle care', 'Forklift licence', 'Inventory', 'Safe driving'],
      bg: ['Шофьорска книжка кат. B', 'Шофьорска книжка кат. C', 'Шофьорска книжка кат. CE', 'Планиране на маршрути',
        'Навигационни приложения', 'Точни доставки', 'Обслужване на клиенти', 'Товарене и разтоварване', 'Наложен платеж',
        'Грижа за автомобила', 'Свидетелство за мотокар', 'Инвентаризация', 'Безопасно шофиране'],
    },
    example: {
      title: { en: 'Over 4,000 deliveries rated 4.9', bg: 'Над 4000 доставки с оценка 4,9' },
      where: { en: 'Glovo, Sofia', bg: 'Glovo, София' },
      description: { en: 'Kept a 98% on-time rate through two winters.', bg: 'Поддържах 98% навременни доставки през две зими.' },
    },
    bio: {
      en: 'Reliable driver who knows the city well and gets every package there on time.',
      bg: 'Надежден шофьор, който познава града и доставя всяка пратка навреме.',
    },
  },
  {
    id: 'retail',
    name: { en: 'Retail & sales', bg: 'Търговия и продажби' },
    framing: 'highlights',
    roles: {
      en: ['Sales assistant', 'Cashier', 'Store manager', 'Sales representative', 'Merchandiser', 'Call centre agent',
        'Shelf stacker', 'Account manager', 'Real estate agent'],
      bg: ['Продавач-консултант', 'Касиер', 'Управител на магазин', 'Търговски представител', 'Мърчандайзер',
        'Оператор в кол център', 'Зареждач на стоки', 'Акаунт мениджър', 'Брокер на недвижими имоти'],
    },
    skills: {
      en: ['Sales', 'Customer service', 'Cash handling', 'Product knowledge', 'Merchandising', 'Stock management', 'Negotiation',
        'CRM systems', 'Phone sales', 'Handling complaints', 'Upselling', 'Hitting targets'],
      bg: ['Продажби', 'Обслужване на клиенти', 'Работа с каса', 'Познаване на продуктите', 'Мърчандайзинг',
        'Управление на наличности', 'Преговори', 'CRM системи', 'Продажби по телефона', 'Работа с рекламации',
        'Допълнителни продажби', 'Изпълнение на цели'],
    },
    example: {
      title: { en: 'Seller of the month, three times', bg: 'Продавач на месеца три пъти' },
      where: { en: 'Technopolis, Sofia', bg: 'Технополис, София' },
      description: { en: "Beat the store's holiday sales target by 20%.", bg: 'Надминах целта за продажби на магазина по празниците с 20%.' },
    },
    bio: {
      en: 'I enjoy helping customers find exactly what they need, so they keep coming back.',
      bg: 'Обичам да помагам на клиентите да намерят точно това, което търсят, за да се връщат отново.',
    },
  },
  {
    id: 'health',
    name: { en: 'Health & care', bg: 'Здраве и грижи' },
    framing: 'highlights',
    roles: {
      en: ['Nurse', 'Caregiver', 'Medical assistant', 'Pharmacist', 'Pharmacy assistant', 'Physiotherapist', 'Dental assistant',
        'Paramedic', 'Doctor', 'Midwife', 'Social care worker'],
      bg: ['Медицинска сестра', 'Болногледач', 'Медицински асистент', 'Фармацевт', 'Помощник-фармацевт', 'Кинезитерапевт',
        'Асистент на зъболекар', 'Парамедик', 'Лекар', 'Акушерка', 'Социален асистент'],
    },
    skills: {
      en: ['Patient care', 'First aid', 'Hygiene standards', 'Giving medication', 'Vital signs', 'Elderly care', 'Medical records',
        'Empathy', 'Calm in emergencies', 'Night shifts', 'Teamwork'],
      bg: ['Грижа за пациенти', 'Първа помощ', 'Хигиенни стандарти', 'Прилагане на лекарства', 'Жизнени показатели',
        'Грижа за възрастни хора', 'Медицинска документация', 'Емпатия', 'Спокойствие в спешни ситуации', 'Нощни смени', 'Работа в екип'],
    },
    example: {
      title: { en: 'Cared for 12 patients per shift', bg: 'Грижа за 12 пациенти на смяна' },
      where: { en: 'Alexandrovska Hospital, Sofia', bg: 'УМБАЛ „Александровска“, София' },
      description: { en: 'Trained three new nurses on the ward routine.', bg: 'Обучих три нови медицински сестри в работата на отделението.' },
    },
    bio: {
      en: 'Caring for people is at the heart of my work. Every patient should feel safe and heard.',
      bg: 'Грижата за хората е в основата на работата ми. Всеки пациент трябва да се чувства спокоен и чут.',
    },
  },
  {
    id: 'trades',
    name: { en: 'Trades & construction', bg: 'Занаяти и строителство' },
    framing: 'highlights',
    roles: {
      en: ['Electrician', 'Plumber', 'Construction worker', 'Carpenter', 'Painter and decorator', 'Welder', 'Car mechanic',
        'Tiler', 'Handyman', 'HVAC technician', 'Locksmith', 'Bricklayer'],
      bg: ['Електротехник', 'Водопроводчик', 'Строителен работник', 'Дърводелец', 'Бояджия', 'Заварчик', 'Автомонтьор',
        'Плочкаджия', 'Майстор за ремонти', 'Техник на климатици', 'Ключар', 'Зидар'],
    },
    skills: {
      en: ['Reading technical drawings', 'Power tools', 'Health and safety', 'Electrical installations', 'Plumbing', 'Welding',
        'Car diagnostics', 'Tiling', 'Painting', 'Measuring and quoting', 'Working at height', 'Driving licence B'],
      bg: ['Четене на чертежи', 'Електрически инструменти', 'Безопасност на труда', 'Електрически инсталации', 'ВиК инсталации',
        'Заваряване', 'Диагностика на автомобили', 'Лепене на плочки', 'Боядисване', 'Измерване и оферти', 'Работа на височина',
        'Шофьорска книжка кат. B'],
    },
    example: {
      title: { en: 'Full bathroom renovation in 10 days', bg: 'Цялостен ремонт на баня за 10 дни' },
      where: { en: 'Private home, Plovdiv', bg: 'Частен дом, Пловдив' },
      description: { en: 'Plumbing, tiling and fittings, finished on budget.', bg: 'ВиК, плочки и монтаж, завършен в рамките на бюджета.' },
    },
    bio: {
      en: 'I take pride in clean, safe work that is finished on time.',
      bg: 'Държа на чистата и безопасна работа, завършена навреме.',
    },
  },
  {
    id: 'beauty',
    name: { en: 'Beauty & fitness', bg: 'Красота и спорт' },
    framing: 'highlights',
    roles: {
      en: ['Hairdresser', 'Barber', 'Make-up artist', 'Nail technician', 'Beautician', 'Massage therapist', 'Personal trainer',
        'Fitness instructor', 'Yoga teacher', 'Lash technician'],
      bg: ['Фризьор', 'Бръснар', 'Гримьор', 'Маникюрист', 'Козметик', 'Масажист', 'Личен треньор', 'Фитнес инструктор',
        'Учител по йога', 'Специалист по мигли'],
    },
    skills: {
      en: ['Haircuts', 'Hair colouring', 'Styling', 'Make-up', 'Manicure and pedicure', 'Skin care', 'Massage', 'Training plans',
        'Nutrition basics', 'Client care', 'Hygiene standards', 'Online booking', 'Social media'],
      bg: ['Подстригване', 'Боядисване на коса', 'Прически', 'Грим', 'Маникюр и педикюр', 'Грижа за кожата', 'Масаж',
        'Тренировъчни програми', 'Основи на храненето', 'Грижа за клиента', 'Хигиенни стандарти', 'Онлайн записване', 'Социални мрежи'],
    },
    example: {
      title: { en: 'Bridal styling for 40+ weddings', bg: 'Булчински прически за над 40 сватби' },
      where: { en: 'Own salon, Varna', bg: 'Собствен салон, Варна' },
      description: { en: 'Hair and make-up for brides and their guests.', bg: 'Прически и грим за булки и гости.' },
    },
    bio: {
      en: 'I help people look and feel their best, one appointment at a time.',
      bg: 'Помагам на хората да изглеждат и да се чувстват най-добре, час след час.',
    },
  },
  {
    id: 'education',
    name: { en: 'Education', bg: 'Образование' },
    framing: 'highlights',
    roles: {
      en: ['Teacher', 'Primary school teacher', 'Kindergarten teacher', 'Tutor', 'Teaching assistant', 'Trainer',
        'English teacher', 'Sports coach', 'Nanny'],
      bg: ['Учител', 'Начален учител', 'Детски учител', 'Частен преподавател', 'Помощник-учител', 'Обучител',
        'Учител по английски', 'Треньор', 'Детегледач'],
    },
    skills: {
      en: ['Lesson planning', 'Classroom management', 'Clear explanations', 'Patience', 'Online teaching', 'Google Classroom',
        'Microsoft Teams', 'Assessment', 'Working with parents', 'Mentoring', 'Creativity'],
      bg: ['Планиране на уроци', 'Управление на класа', 'Ясни обяснения', 'Търпение', 'Онлайн обучение', 'Google Classroom',
        'Microsoft Teams', 'Оценяване', 'Работа с родители', 'Менторство', 'Креативност'],
    },
    example: {
      title: { en: 'Prepared 25 students for national exams', bg: 'Подготвих 25 ученици за НВО' },
      where: { en: 'Secondary school, Sofia', bg: 'Средно училище, София' },
      description: { en: 'The class average rose by a full grade.', bg: 'Средният резултат на класа се повиши с цяла оценка.' },
    },
    bio: {
      en: 'I make lessons clear and lively so that every student keeps up.',
      bg: 'Правя уроците ясни и интересни, за да не изостава нито един ученик.',
    },
  },
  {
    id: 'office',
    name: { en: 'Office & finance', bg: 'Офис и финанси' },
    framing: 'highlights',
    roles: {
      en: ['Office administrator', 'Accountant', 'Bookkeeper', 'HR specialist', 'Recruiter', 'Personal assistant',
        'Customer support agent', 'Project manager', 'Marketing specialist', 'Data entry clerk', 'Financial analyst', 'Lawyer'],
      bg: ['Офис администратор', 'Счетоводител', 'Оперативен счетоводител', 'Специалист „Човешки ресурси“', 'Рекрутър',
        'Личен асистент', 'Специалист обслужване на клиенти', 'Проектен мениджър', 'Маркетинг специалист',
        'Оператор въвеждане на данни', 'Финансов анализатор', 'Юрист'],
    },
    skills: {
      en: ['Microsoft Excel', 'Microsoft Office', 'Accounting software', 'Bookkeeping', 'Payroll', 'Recruitment', 'Scheduling',
        'Organisation', 'Written communication', 'Data entry', 'Reporting', 'Project planning', 'Google Workspace'],
      bg: ['Microsoft Excel', 'Microsoft Office', 'Счетоводен софтуер', 'Счетоводство', 'ТРЗ', 'Подбор на персонал',
        'Графици и срещи', 'Организираност', 'Писмена комуникация', 'Въвеждане на данни', 'Отчети', 'Планиране на проекти',
        'Google Workspace'],
    },
    example: {
      title: { en: 'Cut month-end closing from 5 days to 2', bg: 'Съкратих приключването на месеца от 5 на 2 дни' },
      where: { en: 'Acme Ltd.', bg: 'Acme ООД' },
      description: { en: 'Automated the Excel reports for the finance team.', bg: 'Автоматизирах отчетите в Excel за финансовия екип.' },
    },
    bio: {
      en: 'Organised and precise, I keep the office running so everyone else can focus.',
      bg: 'Обичам реда и точността и се грижа офисът да работи гладко, за да могат останалите да се съсредоточат.',
    },
  },
  {
    id: 'creative',
    name: { en: 'Design & creative', bg: 'Дизайн и творчество' },
    framing: 'work',
    roles: {
      en: ['Graphic designer', 'Photographer', 'Video editor', 'Illustrator', 'Content creator', 'Copywriter',
        'Social media manager', 'Interior designer', 'Animator', 'Musician', 'Tattoo artist'],
      bg: ['Графичен дизайнер', 'Фотограф', 'Видео монтажист', 'Илюстратор', 'Създател на съдържание', 'Копирайтър',
        'Мениджър социални мрежи', 'Интериорен дизайнер', 'Аниматор', 'Музикант', 'Татуист'],
    },
    skills: {
      en: ['Photoshop', 'Illustrator', 'Figma', 'Lightroom', 'Premiere Pro', 'After Effects', 'Canva', 'Branding', 'Photography',
        'Video editing', 'Copywriting', 'Social media', 'Typography', 'Blender'],
      bg: ['Photoshop', 'Illustrator', 'Figma', 'Lightroom', 'Premiere Pro', 'After Effects', 'Canva', 'Брандинг', 'Фотография',
        'Видео монтаж', 'Копирайтинг', 'Социални мрежи', 'Типография', 'Blender'],
    },
    example: {
      title: { en: 'Rebrand for Café Bloom', bg: 'Нова визия за кафе „Блум“' },
      where: { en: 'Illustrator, Figma', bg: 'Illustrator, Figma' },
      description: { en: 'New logo, menus and signage for a local café.', bg: 'Ново лого, менюта и табели за местно кафе.' },
    },
    bio: {
      en: 'I make brands and stories look as good as they sound.',
      bg: 'Правя марките и историите да изглеждат толкова добре, колкото звучат.',
    },
  },
  {
    id: 'services',
    name: { en: 'Security & maintenance', bg: 'Охрана и поддръжка' },
    framing: 'highlights',
    roles: {
      en: ['Security guard', 'Cleaner', 'Janitor', 'Gardener', 'Maintenance worker', 'Porter', 'Car wash attendant',
        'Laundry worker', 'Concierge'],
      bg: ['Охранител', 'Хигиенист', 'Чистач', 'Градинар', 'Работник по поддръжката', 'Портиер', 'Работник в автомивка',
        'Работник в пералня', 'Консиерж'],
    },
    skills: {
      en: ['Punctuality', 'Reliability', 'Cleaning equipment', 'Safety rules', 'CCTV monitoring', 'Access control', 'Gardening',
        'Minor repairs', 'Physical stamina', 'Night shifts', 'Attention to detail'],
      bg: ['Точност', 'Надеждност', 'Почистваща техника', 'Правила за безопасност', 'Видеонаблюдение', 'Контрол на достъпа',
        'Градинарство', 'Дребни ремонти', 'Физическа издръжливост', 'Нощни смени', 'Внимание към детайла'],
    },
    example: {
      title: { en: 'Zero incidents in three years', bg: 'Нито един инцидент за три години' },
      where: { en: 'Paradise Center, Sofia', bg: 'Парадайс Център, София' },
      description: { en: 'Night-shift security for a mall with 300 shops.', bg: 'Нощна охрана на мол с 300 магазина.' },
    },
    bio: {
      en: 'Reliable and punctual, I keep places safe, clean and in good shape.',
      bg: 'Надеждността и точността са моята сила. Пазя местата безопасни, чисти и подредени.',
    },
  },
  {
    id: 'student',
    name: { en: 'Student or first job', bg: 'Студент или първа работа' },
    framing: 'highlights',
    roles: {
      en: ['Student', 'High school student', 'Intern', 'Trainee', 'Volunteer', 'Seasonal worker', 'Part-time worker', 'Graduate'],
      bg: ['Студент', 'Ученик', 'Стажант', 'Обучаващ се', 'Доброволец', 'Сезонен работник', 'Почасов работник', 'Абсолвент'],
    },
    skills: {
      en: ['Quick learner', 'Teamwork', 'Communication', 'Responsibility', 'Microsoft Office', 'Social media', 'Time management',
        'Problem solving', 'Adaptability'],
      bg: ['Бързо учене', 'Работа в екип', 'Комуникативност', 'Отговорност', 'Microsoft Office', 'Социални мрежи',
        'Управление на времето', 'Решаване на проблеми', 'Адаптивност'],
    },
    example: {
      title: { en: 'Organised a charity run for 150 people', bg: 'Организирах благотворителен крос за 150 души' },
      where: { en: 'University volunteer club', bg: 'Доброволчески клуб в университета' },
      description: { en: 'Handled sign-ups, sponsors and the day itself.', bg: 'Записвания, спонсори и самия ден.' },
    },
    bio: {
      en: "I'm looking for a place where I can learn fast, work hard and grow.",
      bg: 'Търся място, където да уча бързо, да работя усърдно и да се развивам.',
    },
  },
];

/** Skills that fit almost any job, offered after the field's own skills. */
export const GENERAL_SKILLS: List = {
  en: ['Communication', 'Teamwork', 'Responsibility', 'Punctuality', 'English', 'German', 'Driving licence B', 'Microsoft Office'],
  bg: ['Комуникативност', 'Работа в екип', 'Отговорност', 'Точност', 'Английски език', 'Немски език', 'Шофьорска книжка кат. B', 'Microsoft Office'],
};

/** Shown before a field is picked, to show the range of jobs. */
const POPULAR: { field: FieldId; index: number }[] = [
  { field: 'hospitality', index: 0 }, { field: 'transport', index: 1 }, { field: 'retail', index: 0 },
  { field: 'tech', index: 0 }, { field: 'health', index: 0 }, { field: 'trades', index: 0 },
  { field: 'beauty', index: 0 }, { field: 'education', index: 0 }, { field: 'office', index: 1 },
  { field: 'creative', index: 0 },
];

export const FIELD_IDS = PROFESSIONS.map((p) => p.id);
export const professionById = (id: FieldId | '') => PROFESSIONS.find((p) => p.id === id);

export const popularRoles = (lang: Lang) =>
  POPULAR.map(({ field, index }) => professionById(field)!.roles[lang][index]);

/** All roles in one language, with their field, for search. */
export const allRoles = (lang: Lang) =>
  PROFESSIONS.flatMap((p) => p.roles[lang].map((name) => ({ name, field: p.id })));

/** Finds the field of a role typed or picked in either language. */
export function fieldOfRole(role: string): FieldId | '' {
  const r = role.trim().toLowerCase();
  if (!r) return '';
  const hit = PROFESSIONS.find((p) => [...p.roles.en, ...p.roles.bg].some((x) => x.toLowerCase() === r));
  return hit?.id ?? '';
}

export const framingOf = (field: FieldId | ''): Framing => professionById(field)?.framing ?? 'highlights';

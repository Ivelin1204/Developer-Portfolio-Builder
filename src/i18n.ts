import { usePortfolio } from './store';
import type { Framing } from './data/professions';
import type { FieldId, Lang, PaletteId, TemplateId } from './types';

export const LANGS: { id: Lang; short: string; name: string }[] = [
  { id: 'en', short: 'EN', name: 'English' },
  { id: 'bg', short: 'БГ', name: 'Български' },
];

type Field = { label: string; placeholder: string };

interface Persona {
  name: string;
  role: string;
  location: string;
  about: string;
  skills: string[];
  projects: { title: string; description: string; tech: string }[];
  email: string;
  field: FieldId;
}

const en = {
  meta: {
    title: 'Portfolio Builder — answer a few questions, get a portfolio',
  },
  common: {
    back: 'Back',
    continue: 'Continue',
    skip: 'Skip for now',
    finish: 'Finish',
    cancel: 'Cancel',
    close: 'Close',
    preview: 'Preview',
    language: 'Language',
  },
  logo: { name: 'Portfolio Builder', home: 'Portfolio Builder, back to start' },
  welcome: {
    title: 'Answer nine questions. Get a portfolio.',
    leadShort: 'Answer, and watch your portfolio build itself. Works for any job, with a PDF CV at the end.',
    lead: 'Type your answers and watch your portfolio build itself next to them. It works for any job, from waiter to developer. When you are done, download it as a one-page PDF CV. No account, and nothing leaves your browser.',
    start: 'Start building',
    continueAs: (name: string) => `Continue as ${name}`,
    continueGeneric: 'Continue where you left off',
    startFresh: 'Start fresh',
    import: 'Import answers',
  },
  menu: { more: 'More actions', import: 'Import answers', export: 'Export answers', startOver: 'Start over' },
  progress: {
    label: 'Steps',
    count: (now: number, total: number) => `${now} of ${total}`,
    notReached: 'not reached yet',
  },
  turn: {
    skipped: 'Skipped',
    edit: (label: string, summary: string) => `Edit ${label}: ${summary}`,
  },
  list: { more: (head: string, n: number) => `${head} and ${n} more` },
  steps: {
    name: {
      label: 'Name',
      question: "Hi there. What's your name?",
      field: { label: 'Your full name', placeholder: 'Jane Doe' } as Field,
    },
    role: {
      label: 'Role',
      question: (first: string) => (first ? `Nice to meet you, ${first}. What do you do?` : 'What do you do?'),
      field: { label: 'Your role or job title', placeholder: 'Waiter' } as Field,
      helper: 'Pick your field and a role, or type your own.',
      fieldLabel: 'Your field',
      changeField: 'Change',
      popular: 'Popular roles',
      inField: 'Roles',
      matching: 'Matching roles',
    },
    about: {
      label: 'About',
      question: 'Tell people what you are about.',
      helper: 'Two or three sentences on what you build and what you care about.',
      bio: { label: 'A short bio', placeholder: 'I love what I do and I care about the details people notice.' } as Field,
      addPhoto: 'Add a photo',
      addPhotoHint: 'Optional. A clear headshot works best.',
      changePhoto: 'Change photo',
      photoDone: 'Looking sharp',
      changePhotoHint: 'Click the photo to change it.',
      removePhoto: 'Remove photo',
      addedPhoto: 'Added a photo',
    },
    skills: {
      label: 'Skills',
      question: 'What are you good at?',
      helper: 'Pick from the list or type your own.',
      field: { label: 'Add a skill', placeholder: 'Type and press Enter' } as Field,
      yours: 'Your skills',
      popular: 'Popular skills',
      remove: (s: string) => `Remove ${s}`,
    },
    /* The fifth step changes with the field: code projects, work samples or achievements.
       Placeholders for title, tech and description come from the field's example. */
    projects: {
      projects: {
        label: 'Projects',
        question: 'Show off a few things you built.',
        helper: 'Two or three strong projects beat ten small ones.',
        add: 'Add a project',
        fresh: 'New project',
        fields: {
          title: { label: 'Name', placeholder: 'Task Manager' },
          link: { label: 'Link', placeholder: 'github.com/you/project' },
          tech: { label: 'Built with', placeholder: 'React, TypeScript' },
          description: { label: 'What it does', placeholder: 'What it does and who it helps.' },
        } as Record<string, Field>,
      },
      work: {
        label: 'Work',
        question: 'Show a few pieces of your work.',
        helper: 'Pick the ones that show your style best.',
        add: 'Add a piece',
        fresh: 'New piece',
        fields: {
          title: { label: 'Name', placeholder: 'Rebrand for a café' },
          link: { label: 'Link', placeholder: 'behance.net/you/project' },
          tech: { label: 'Tools', placeholder: 'Illustrator, Figma' },
          description: { label: 'What it is', placeholder: 'What you made and for whom.' },
        } as Record<string, Field>,
      },
      highlights: {
        label: 'Highlights',
        question: 'What are you proud of at work?',
        helper: 'Achievements, numbers and praise from customers all count.',
        add: 'Add an achievement',
        fresh: 'New achievement',
        fields: {
          title: { label: 'What you achieved', placeholder: 'Employee of the month' },
          tech: { label: 'Where', placeholder: 'Company, city' },
          link: { label: 'Link (optional)', placeholder: 'Photos, reviews or an article' },
          description: { label: 'Details', placeholder: 'A sentence on how you did it.' },
        } as Record<string, Field>,
      },
    } as Record<Framing, { label: string; question: string; helper: string; add: string; fresh: string; fields: Record<string, Field> }>,
    experience: {
      label: 'Experience',
      question: 'Where have you worked?',
      helper: 'Jobs, internships and freelance work all count.',
      skip: "I'm just starting out",
      add: 'Add a job',
      fresh: 'New job',
      at: (role: string, company: string) => [role, company].filter(Boolean).join(' at '),
      fields: {
        role: { label: 'Role', placeholder: 'Waiter' },
        company: { label: 'Company', placeholder: 'Acme Ltd.' },
        period: { label: 'When', placeholder: '2023 – now' },
        description: { label: 'What you did', placeholder: 'Your main tasks and what you were trusted with.' },
      } as Record<string, Field>,
    },
    education: {
      label: 'Education',
      question: 'Where did you study?',
      helper: 'Schools, universities, bootcamps or online courses.',
      add: 'Add a school or course',
      fresh: 'New school',
      fields: {
        school: { label: 'School or course', placeholder: 'Sofia University' },
        degree: { label: 'Degree', placeholder: 'B.Sc. Computer Science' },
        period: { label: 'When', placeholder: '2019 – 2023' },
      } as Record<string, Field>,
    },
    contact: {
      label: 'Contact',
      question: 'How can people reach you?',
      helper: 'Fill in only what you want to be public.',
      email: { label: 'Email', placeholder: 'jane@example.com' } as Field,
      city: { label: 'City', placeholder: 'Sofia, Bulgaria' } as Field,
      github: { label: 'GitHub', placeholder: 'github.com/janedoe' } as Field,
      linkedin: { label: 'LinkedIn', placeholder: 'linkedin.com/in/janedoe' } as Field,
      website: { label: 'Website', placeholder: 'janedoe.dev' } as Field,
      phone: { label: 'Phone', placeholder: '+359 88 123 4567' } as Field,
      websiteWord: 'website',
      phoneWord: 'phone',
    },
    style: {
      label: 'Style',
      question: 'Last one. Pick a look.',
      helper: 'You can change this any time.',
      template: 'Template',
      colour: 'Colour',
      mode: 'Mode',
      font: 'Font',
      portfolioLang: 'Portfolio language',
    },
  },
  templates: {
    bento: { name: 'Bento', blurb: 'Colourful blocks in a grid' },
    editorial: { name: 'Editorial', blurb: 'Huge type, magazine feel' },
    minimal: { name: 'Minimal', blurb: 'Quiet and focused' },
  } as Record<TemplateId, { name: string; blurb: string }>,
  palettes: { flame: 'Flame', iris: 'Iris', sun: 'Sun', sky: 'Sky', mint: 'Mint' } as Record<PaletteId, string>,
  modes: { light: 'Light', dark: 'Dark' },
  stage: {
    tabs: 'Preview',
    website: 'Website',
    cv: 'CV',
    template: 'Template',
    toLight: 'Switch portfolio to light mode',
    toDark: 'Switch portfolio to dark mode',
    download: 'Download PDF',
    close: 'Close preview',
  },
  done: {
    title: (first: string) => (first ? `Looking good, ${first}.` : 'Looking good.'),
    lead: 'Your portfolio is saved in this browser. Take it with you as a PDF, or keep your answers as a file.',
    cvTitle: 'Download your CV',
    cvText: 'One A4 page as a PDF, ready to send.',
    exportTitle: 'Export your answers',
    exportText: 'A JSON file you can import on another device.',
    editTitle: 'Edit your answers',
    editText: 'Go back to the conversation.',
    startOver: 'Start over with a blank portfolio',
  },
  cvModal: { title: 'Your CV', sub: 'One A4 page, built from the same answers.', download: 'Download PDF' },
  dialogs: {
    replaceTitle: 'Replace your answers?',
    replaceBody: (name: string) => `The file will replace everything you have entered so far with ${name ? `${name}'s` : 'the imported'} portfolio.`,
    replaceConfirm: 'Replace answers',
    startOverTitle: 'Start over?',
    startOverBody: 'This clears every answer and your photo from this browser. Export your answers first if you want to keep them.',
    startOverConfirm: 'Clear everything',
  },
  toasts: {
    imported: (first: string) => (first ? `Imported ${first}'s portfolio` : 'Imported your portfolio'),
    exported: 'Exported your answers as a JSON file',
  },
  errors: {
    'not-json': 'This file is not valid JSON. Export a file from Portfolio Builder and try again.',
    'no-data': 'No portfolio data was found in this file.',
    'not-image': 'Choose an image file (JPG, PNG or WebP).',
    'broken-image': 'This image could not be opened. Try a JPG or PNG.',
  } as Record<string, string>,
  /* Labels printed on the portfolio and the CV */
  pf: {
    yourName: 'Your name',
    whatYouDo: 'What you do',
    about: 'About',
    bioGhost: 'Your bio lands here.',
    toolbox: 'Skills',
    skill: 'Skill',
    sayHello: 'Say hello',
    linksGhost: 'Your links land here.',
    sections: { projects: 'Projects', work: 'Work', highlights: 'Highlights' } as Record<Framing, string>,
    ghosts: { projects: 'Your projects', work: 'Your work', highlights: 'Your highlights' } as Record<Framing, string>,
    ghostText: 'Each one gets its own block.',
    experience: 'Experience',
    education: 'Education',
    skills: 'Skills',
    contact: 'Contact',
    profile: 'Profile',
    open: (title: string) => `Open ${title}`,
    roleIn: (place: string) => ` in ${place}`,
  },
  /* The start screen cycles through these to show the range of jobs. */
  demo: [
    {
      name: 'Mira Petrova', role: 'Frontend Developer', location: 'Plovdiv',
      about: 'I turn messy product ideas into fast, friendly interfaces.',
      skills: ['React', 'TypeScript', 'Figma', 'Node.js', 'CSS'],
      projects: [
        { title: 'Trailmap', description: 'Offline hiking maps for the Rhodopes.', tech: 'React Native' },
        { title: 'Pantry', description: 'Recipes from what is left in your fridge.', tech: 'Next.js' },
      ],
      email: 'mira@example.com', field: 'tech',
    },
    {
      name: 'Georgi Ivanov', role: 'Barista', location: 'Varna',
      about: 'Good coffee and a warm welcome, every morning from seven.',
      skills: ['Coffee making', 'Latte art', 'Customer service', 'Cash handling', 'English'],
      projects: [
        { title: 'Regional latte art champion', description: 'First place out of 24 baristas.', tech: 'Varna Coffee Fest' },
        { title: '300 coffees on a Saturday', description: 'Kept the queue under five minutes.', tech: 'Café Morski' },
      ],
      email: 'georgi@example.com', field: 'hospitality',
    },
    {
      name: 'Elena Stoyanova', role: 'Courier', location: 'Sofia',
      about: 'I know every shortcut in the city and every package arrives on time.',
      skills: ['Driving licence B', 'Route planning', 'Customer service', 'Cash on delivery', 'Punctuality'],
      projects: [
        { title: '5,000 deliveries rated 4.9', description: '98% on time through two winters.', tech: 'Speedy, Sofia' },
        { title: 'Courier of the year', description: 'Chosen by the regional team.', tech: 'Speedy' },
      ],
      email: 'elena@example.com', field: 'transport',
    },
  ] as Persona[],
};

export type Dict = typeof en;

const bg: Dict = {
  meta: {
    title: 'Portfolio Builder — отговори на няколко въпроса и вземи портфолио',
  },
  common: {
    back: 'Назад',
    continue: 'Продължи',
    skip: 'Пропусни засега',
    finish: 'Готово',
    cancel: 'Отказ',
    close: 'Затвори',
    preview: 'Преглед',
    language: 'Език',
  },
  logo: { name: 'Portfolio Builder', home: 'Portfolio Builder, към началото' },
  welcome: {
    title: 'Девет въпроса. Готово портфолио.',
    leadShort: 'Отговаряш и портфолиото ти се сглобява само. За всяка професия, с CV в PDF накрая.',
    lead: 'Пиши отговорите си и гледай как портфолиото ти се сглобява до тях. Става за всяка професия, от сервитьор до програмист. Накрая го свали като CV на една страница в PDF. Без регистрация, и нищо не напуска браузъра ти.',
    start: 'Започни',
    continueAs: (name: string) => `Продължи като ${name}`,
    continueGeneric: 'Продължи откъдето спря',
    startFresh: 'Започни отначало',
    import: 'Импортирай отговори',
  },
  menu: { more: 'Още действия', import: 'Импортирай отговори', export: 'Експортирай отговорите', startOver: 'Започни отначало' },
  progress: {
    label: 'Стъпки',
    count: (now: number, total: number) => `${now} от ${total}`,
    notReached: 'още не е достигната',
  },
  turn: {
    skipped: 'Пропуснато',
    edit: (label: string, summary: string) => `Редактирай ${label}: ${summary}`,
  },
  list: { more: (head: string, n: number) => `${head} и още ${n}` },
  steps: {
    name: {
      label: 'Име',
      question: 'Здравей! Как се казваш?',
      field: { label: 'Име и фамилия', placeholder: 'Иван Петров' },
    },
    role: {
      label: 'Роля',
      question: (first: string) => (first ? `Приятно ми е, ${first}. С какво се занимаваш?` : 'С какво се занимаваш?'),
      field: { label: 'Роля или длъжност', placeholder: 'Сервитьор' },
      helper: 'Избери сфера и роля или напиши своята.',
      fieldLabel: 'Сфера',
      changeField: 'Смени',
      popular: 'Популярни роли',
      inField: 'Роли',
      matching: 'Съвпадащи роли',
    },
    about: {
      label: 'За теб',
      question: 'Разкажи накратко за себе си.',
      helper: 'Две-три изречения за това какво правиш и какво те вълнува.',
      bio: { label: 'Кратко представяне', placeholder: 'Обичам това, което правя, и обръщам внимание на детайлите.' },
      addPhoto: 'Добави снимка',
      addPhotoHint: 'По желание. Най-добре стои ясна снимка на лицето.',
      changePhoto: 'Смени снимката',
      photoDone: 'Изглеждаш страхотно',
      changePhotoHint: 'Кликни върху снимката, за да я смениш.',
      removePhoto: 'Премахни снимката',
      addedPhoto: 'Добавена снимка',
    },
    skills: {
      label: 'Умения',
      question: 'Какви са силните ти страни?',
      helper: 'Избери от списъка или напиши свои.',
      field: { label: 'Добави умение', placeholder: 'Напиши и натисни Enter' },
      yours: 'Твоите умения',
      popular: 'Популярни умения',
      remove: (s: string) => `Премахни ${s}`,
    },
    projects: {
      projects: {
        label: 'Проекти',
        question: 'Покажи няколко свои проекта.',
        helper: 'Два-три силни проекта са по-добри от десет малки.',
        add: 'Добави проект',
        fresh: 'Нов проект',
        fields: {
          title: { label: 'Име', placeholder: 'Списък със задачи' },
          link: { label: 'Линк', placeholder: 'github.com/ti/proekt' },
          tech: { label: 'Направен с', placeholder: 'React, TypeScript' },
          description: { label: 'Какво прави', placeholder: 'Какво прави и на кого помага.' },
        },
      },
      work: {
        label: 'Работи',
        question: 'Покажи няколко свои работи.',
        helper: 'Избери тези, които най-добре показват стила ти.',
        add: 'Добави работа',
        fresh: 'Нова работа',
        fields: {
          title: { label: 'Име', placeholder: 'Нова визия за кафене' },
          link: { label: 'Линк', placeholder: 'behance.net/ti/proekt' },
          tech: { label: 'Инструменти', placeholder: 'Illustrator, Figma' },
          description: { label: 'Какво представлява', placeholder: 'Какво направи и за кого.' },
        },
      },
      highlights: {
        label: 'Постижения',
        question: 'С какво се гордееш в работата си?',
        helper: 'Броят се постижения, числа и похвали от клиенти.',
        add: 'Добави постижение',
        fresh: 'Ново постижение',
        fields: {
          title: { label: 'Какво постигна', placeholder: 'Служител на месеца' },
          tech: { label: 'Къде', placeholder: 'Фирма, град' },
          link: { label: 'Линк (по желание)', placeholder: 'Снимки, отзиви или статия' },
          description: { label: 'Подробности', placeholder: 'Едно изречение как го постигна.' },
        },
      },
    },
    experience: {
      label: 'Опит',
      question: 'Какъв професионален опит имаш?',
      helper: 'Брои се всичко: работа, стаж и фрийланс.',
      skip: 'Тепърва започвам',
      add: 'Добави позиция',
      fresh: 'Нова позиция',
      at: (role: string, company: string) => [role, company].filter(Boolean).join(' в '),
      fields: {
        role: { label: 'Позиция', placeholder: 'Сервитьор' },
        company: { label: 'Фирма', placeholder: 'Acme ООД' },
        period: { label: 'Период', placeholder: '2023 – сега' },
        description: { label: 'С какво се занимаваше', placeholder: 'Основните ти задачи и за какво отговаряше.' },
      },
    },
    education: {
      label: 'Образование',
      question: 'Какво е образованието ти?',
      helper: 'Училища, университети, академии и онлайн курсове.',
      add: 'Добави училище или курс',
      fresh: 'Ново обучение',
      fields: {
        school: { label: 'Училище или курс', placeholder: 'Софийски университет' },
        degree: { label: 'Степен', placeholder: 'Бакалавър, Компютърни науки' },
        period: { label: 'Период', placeholder: '2019 – 2023' },
      },
    },
    contact: {
      label: 'Контакти',
      question: 'Как могат да се свържат с теб?',
      helper: 'Попълни само това, което искаш да е публично.',
      email: { label: 'Имейл', placeholder: 'ivan@example.com' },
      city: { label: 'Град', placeholder: 'София' },
      github: { label: 'GitHub', placeholder: 'github.com/ivanpetrov' },
      linkedin: { label: 'LinkedIn', placeholder: 'linkedin.com/in/ivanpetrov' },
      website: { label: 'Уебсайт', placeholder: 'ivanpetrov.dev' },
      phone: { label: 'Телефон', placeholder: '+359 88 123 4567' },
      websiteWord: 'уебсайт',
      phoneWord: 'телефон',
    },
    style: {
      label: 'Стил',
      question: 'Последно. Избери визия.',
      helper: 'Можеш да я промениш по всяко време.',
      template: 'Шаблон',
      colour: 'Цвят',
      mode: 'Режим',
      font: 'Шрифт',
      portfolioLang: 'Език на портфолиото',
    },
  },
  templates: {
    bento: { name: 'Бенто', blurb: 'Цветни блокове в мрежа' },
    editorial: { name: 'Списание', blurb: 'Огромни заглавия' },
    minimal: { name: 'Минимал', blurb: 'Спокоен и изчистен' },
  },
  palettes: { flame: 'Пламък', iris: 'Ирис', sun: 'Слънце', sky: 'Небе', mint: 'Мента' },
  modes: { light: 'Светъл', dark: 'Тъмен' },
  stage: {
    tabs: 'Преглед',
    website: 'Сайт',
    cv: 'CV',
    template: 'Шаблон',
    toLight: 'Светъл режим за портфолиото',
    toDark: 'Тъмен режим за портфолиото',
    download: 'Свали PDF',
    close: 'Затвори прегледа',
  },
  done: {
    title: (first: string) => (first ? `Изглежда страхотно, ${first}.` : 'Изглежда страхотно.'),
    lead: 'Портфолиото ти е запазено в този браузър. Вземи го като PDF или запази отговорите си във файл.',
    cvTitle: 'Свали CV-то си',
    cvText: 'Една A4 страница в PDF, готова за изпращане.',
    exportTitle: 'Експортирай отговорите',
    exportText: 'JSON файл, който можеш да импортираш на друго устройство.',
    editTitle: 'Редактирай отговорите',
    editText: 'Върни се към разговора.',
    startOver: 'Започни отначало с празно портфолио',
  },
  cvModal: { title: 'Твоето CV', sub: 'Една A4 страница от същите отговори.', download: 'Свали PDF' },
  dialogs: {
    replaceTitle: 'Да заменя ли отговорите?',
    replaceBody: (name: string) => `Файлът ще замени всички досегашни отговори с ${name ? `портфолиото на ${name}` : 'импортираното портфолио'}.`,
    replaceConfirm: 'Замени отговорите',
    startOverTitle: 'Да започнем ли отначало?',
    startOverBody: 'Това изтрива всички отговори и снимката ти от този браузър. Ако искаш да ги запазиш, първо ги експортирай.',
    startOverConfirm: 'Изтрий всичко',
  },
  toasts: {
    imported: (first: string) => (first ? `Портфолиото на ${first} е импортирано` : 'Портфолиото е импортирано'),
    exported: 'Отговорите са експортирани в JSON файл',
  },
  errors: {
    'not-json': 'Файлът не е валиден JSON. Експортирай файл от Portfolio Builder и опитай пак.',
    'no-data': 'Във файла няма данни за портфолио.',
    'not-image': 'Избери изображение (JPG, PNG или WebP).',
    'broken-image': 'Снимката не може да се отвори. Опитай с JPG или PNG.',
  },
  pf: {
    yourName: 'Твоето име',
    whatYouDo: 'С какво се занимаваш',
    about: 'За мен',
    bioGhost: 'Тук ще се появи представянето ти.',
    toolbox: 'Умения',
    skill: 'Умение',
    sayHello: 'Пиши ми',
    linksGhost: 'Тук ще се появят линковете ти.',
    sections: { projects: 'Проекти', work: 'Работи', highlights: 'Постижения' },
    ghosts: { projects: 'Твоите проекти', work: 'Твоите работи', highlights: 'Твоите постижения' },
    ghostText: 'Всеки получава свой блок.',
    experience: 'Опит',
    education: 'Образование',
    skills: 'Умения',
    contact: 'Контакти',
    profile: 'Профил',
    open: (title: string) => `Отвори ${title}`,
    roleIn: (place: string) => `, ${place}`,
  },
  demo: [
    {
      name: 'Мира Петрова', role: 'Frontend разработчик', location: 'Пловдив',
      about: 'Превръщам разхвърляни идеи в бързи и приятни интерфейси.',
      skills: ['React', 'TypeScript', 'Figma', 'Node.js', 'CSS'],
      projects: [
        { title: 'Пътеки', description: 'Офлайн карти за преходи в Родопите.', tech: 'React Native' },
        { title: 'Килер', description: 'Рецепти от това, което е останало в хладилника.', tech: 'Next.js' },
      ],
      email: 'mira@example.com', field: 'tech',
    },
    {
      name: 'Георги Иванов', role: 'Бариста', location: 'Варна',
      about: 'Хубаво кафе и топло посрещане всяка сутрин от седем.',
      skills: ['Приготвяне на кафе', 'Лате арт', 'Обслужване на клиенти', 'Работа с каса', 'Английски език'],
      projects: [
        { title: 'Регионален шампион по лате арт', description: 'Първо място сред 24 баристи.', tech: 'Varna Coffee Fest' },
        { title: '300 кафета в събота', description: 'Опашката никога над пет минути.', tech: 'Кафе „Морски“' },
      ],
      email: 'georgi@example.com', field: 'hospitality',
    },
    {
      name: 'Елена Стоянова', role: 'Куриер', location: 'София',
      about: 'Знам всеки пряк път в града и всяка пратка пристига навреме.',
      skills: ['Шофьорска книжка кат. B', 'Планиране на маршрути', 'Обслужване на клиенти', 'Наложен платеж', 'Точност'],
      projects: [
        { title: '5000 доставки с оценка 4,9', description: '98% навреме през две зими.', tech: 'Спиди, София' },
        { title: 'Куриер на годината', description: 'Избрана от регионалния екип.', tech: 'Спиди' },
      ],
      email: 'elena@example.com', field: 'transport',
    },
  ],
};

export const DICTS: Record<Lang, Dict> = { en, bg };

/** Texts for the app interface, in the language picked in the header. */
export const useT = (): Dict => DICTS[usePortfolio((s) => s.lang)];
export const getT = (): Dict => DICTS[usePortfolio.getState().lang];

/** The language the portfolio and CV are printed in. */
export const usePortfolioLang = (): Lang =>
  usePortfolio((s) => (s.design.lang === 'auto' ? s.lang : s.design.lang));

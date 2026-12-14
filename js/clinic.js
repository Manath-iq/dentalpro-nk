(() => {
  const $ = selector => document.querySelector(selector);
  const dialog = $('#detail');
  const body = $('#detail-body');
  const service = $('#f-svc');
  const doctor = $('#f-doctor');

  const groups = [
  {
    "key": "therapy",
    "title": "Лечение зубов",
    "prompt": "Болит зуб",
    "category": "Лечение зубов",
    "rows": [
      [
        "Лечение кариеса",
        "Запись"
      ],
      [
        "Лечение пульпита",
        "Запись"
      ],
      [
        "Лечение периодонтита",
        "Запись"
      ]
    ]
  },
  {
    "key": "restore",
    "title": "Реставрация",
    "prompt": "Скол на зубе",
    "category": "Реставрация",
    "rows": [
      [
        "Реставрация передних зубов",
        "Запись"
      ],
      [
        "Световая пломба",
        "Запись"
      ]
    ]
  },
  {
    "key": "prosthetic",
    "title": "Протезирование",
    "prompt": "Нужна коронка",
    "category": "Протезирование",
    "rows": [
      [
        "Консультация ортопеда",
        "Запись"
      ],
      [
        "Коронка на зуб",
        "Запись"
      ]
    ]
  },
  {
    "key": "implant",
    "title": "Имплантация",
    "prompt": "Нет зуба",
    "category": "Имплантация",
    "rows": [
      [
        "Консультация по имплантации",
        "Запись"
      ],
      [
        "Установка импланта",
        "Запись"
      ]
    ]
  },
  {
    "key": "prevent",
    "title": "Профилактика",
    "prompt": "Защитить эмаль",
    "category": "Профилактика",
    "rows": [
      [
        "Фторирование эмали",
        "Запись"
      ],
      [
        "Герметизация фиссур",
        "Запись"
      ]
    ]
  }
];
  const team = [
  [
    "1",
    "Эльмира Фанисовна Вафина",
    "Стоматолог",
    null,
    "therapy",
    "Лечение зубов"
  ],
  [
    "2",
    "Марат Айратович Вафин",
    "Стоматолог-ортопед",
    null,
    "prosthetic implant",
    "Протезирование, Имплантация"
  ]
  ].map(([id,name,role,year,keys,focus,education]) => {
    const [first,,last] = name.split(' ');
    return {id,name,role,year,keys:keys.split(' '),focus,education,short:first+' '+last};
  });
  const forService = key => team.filter(person => person.keys.includes(key));
  const refresh = () => {
    window.lenis?.resize();
    window.ScrollTrigger?.refresh();
  };
  function openDetail(markup) {
    body.innerHTML = markup;
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  $('.dismiss').onclick = () => dialog.close();
  dialog.onclick = e => {
    if (e.target === dialog) dialog.close();
  };

  $('#team').innerHTML = team.map((d,i) => `
    <li class="doc" ${i >= 4 ? 'hidden' : ''}>
      <button data-profile="${d.id}">
        <span class="doc__photo"><img alt="" loading="lazy" src="img/team/${d.keys[0]}.webp"></span>
        <span class="doc-name">${d.id === '1' ? 'Лечение зубов' : 'Протезирование и имплантация'}</span>
        <span class="doc__role">Кто ведёт приём ↗</span>
      </button>
    </li>`).join('');
  $('#expand-team').onclick = e => {
    const button = e.currentTarget;
    const expand = button.getAttribute('aria-expanded') === 'false';
    document.querySelectorAll('#team li:nth-child(n+5)').forEach(li => li.hidden = !expand);
    button.setAttribute('aria-expanded', expand);
    button.textContent = expand ? 'Свернуть' : 'Все специалисты (2)';
    refresh();
    if (!expand) $('#doctors').scrollIntoView();
  };
  function profile(id, selected) {
    const d = team.find(item => item.id === id);
    const key = selected || d.keys[0];
    const g = groups.find(item => item.key === key);
    openDetail(`<div class="profile">

      <div><p>${d.role}</p><h2 id="detail-title">${d.name}</h2>
      ${d.year ? `<b>Практика с ${d.year} года</b>` : ''}
      <p>${d.focus}</p>${id === '2' ? '<p><a class="inline-link" href="https://prodoctorov.ru/nizhnekamsk/vrach/926178-vafin/" target="_blank" rel="noopener">Профиль на ПроДокторов ↗</a></p>' : ''}
      ${d.education ? `<b>Образование</b><p>${d.education}</p>` : ''}
      <p>${g.rows.map(row => row[0]).join(" · ")}</p>
      <a class="btn btn--lime" href="#booking" data-book="${key}" data-doctor="${id}">Записаться к врачу ↗</a></div>
    </div>`);
  }

  $('#options').innerHTML = groups.map(g => `<button data-find="${g.key}">${g.prompt}</button>`).join('');
  function find(key) {
    const g = groups.find(group => group.key === key);
    const d = forService(key)[0];
    document.querySelectorAll('#options button').forEach(b => b.setAttribute('aria-pressed', b.dataset.find === key));
    $('#match').innerHTML = d ? `
      <button data-profile="${d.id}" data-key="${key}"><span>${d.short} ↗<small>${d.role}</small></span></button>
      <h3>${g.category}</h3>
      <p>${g.rows.map(row => row[0]).join(" · ")}</p>
      <a class="btn btn--lime" href="#booking" data-book="${key}" data-doctor="${d.id}">Записаться ↗</a>` :
      `<h3>${g.title}</h3><p>Администратор поможет выбрать врача и время приёма.</p>
      <a class="btn btn--lime" href="#booking" data-book="${key}">К записи ↗</a>`;
  }
  find(groups[0].key);

  function prices() {
    openDetail(`<div class="price-list">
      <h2 id="detail-title">Услуги</h2>
      <input type="search" aria-label="Поиск по услугам" placeholder="Например, кариес">
      <p class="empty" hidden>Ничего не нашли. Попробуйте другое название.</p>
      ${groups.filter(g => g.rows.length).map((g,i) => `
        <details ${i === 0 ? 'open' : ''}><summary>${g.category}</summary>
        ${g.rows.map(([name,price],j) => `
          <a href="#booking" data-book="${g.key}" data-row="${j}" aria-label="Записаться — ${name}, ${price}">
          <span>${name}</span><b>${price} ↗</b></a>`).join('')}
        </details>`).join('')}
      <p>Стоимость услуг уточняйте по телефону <a href="tel:+79178800095">+7 (917) 880-00-95</a>.</p>
    </div>`);
    const normalize = value => value.toLowerCase().replaceAll('ё','е').trim();
    body.querySelector('input').oninput = e => {
      const q = normalize(e.target.value);
      let count = 0;
      body.querySelectorAll('details').forEach((section,i) => {
        const category = normalize(section.querySelector('summary').textContent);
        let matches = 0;
        section.querySelectorAll('a').forEach(link => {
          link.hidden = !normalize(category+' '+link.textContent).includes(q);
          if (!link.hidden) matches++;
        });
        section.hidden = !matches;
        section.open = q ? !!matches : i === 0;
        count += matches;
      });
      $('.empty').hidden = !!count;
    };
  }

  groups.filter(g => g.rows.length).forEach(g => service.add(new Option(g.title,g.key)));
  function choose(key = '', id = '', row) {
    service.value = key;
    doctor.replaceChildren(new Option('Подберёт администратор',''));
    (key ? forService(key) : team).forEach(d => doctor.add(new Option(d.short,d.id)));
    doctor.value = id;
    const item = groups.find(g => g.key === key)?.rows[row];
    $('#picked').hidden = !item;
    $('#picked').textContent = item ? item[0] : '';
    updateCall();
  }
  function updateCall() {
    const branch = $('#branch')?.value;
    const topic = service.selectedOptions[0].textContent;
    const person = doctor.value ? doctor.selectedOptions[0].textContent : '';
    $('#call-note').textContent = 'Для записи по телефону — ' + [topic,person,branch].filter(Boolean).join(' · ');
    const phone = '+7 (917) 880-00-95';
    $('#call').href = 'tel:+' + phone.replace(/\D/g,'');
    $('#call').textContent = 'Позвонить ' + phone;
  }
  choose();
  service.onchange = () => choose(service.value);
  doctor.onchange = () => {
    if (!service.value && doctor.value) choose(team.find(d => d.id === doctor.value).keys[0], doctor.value);
    else updateCall();
  };
  $('#branch')?.addEventListener('change', updateCall);

  const reviews = [
  [
    "Коронка и имплант",
    "Пациент рассказал, как вместе с Маратом Вафиным выбрал разные решения для двух зубов. Один восстановили коронкой, на месте второго установили имплант."
  ],
  [
    "Лечение кариеса",
    "Мама пациентки обратилась к Эльмире Вафиной, заметив полоску на зубе дочери. В отзыве она описала, как дочь справилась с волнением на приёме."
  ]
];
  let current = 0;
  function showReview(step) {
    current = (current + step + reviews.length) % reviews.length;
    const [quote,summary] = reviews[current];
    $('.review-nav span').textContent = `0${current+1} / 0${reviews.length}`;
    $('.review__lead').textContent = quote;
    $('.review blockquote p+p').textContent = summary;

  }
  showReview(0);

  document.addEventListener('click', e => {
    const link = e.target.closest('button,a');
    if (!link || e.defaultPrevented) return;
    const data = link.dataset;
    if (data.find) find(data.find);
    if (data.profile) profile(data.profile, data.key);
    if ('prices' in data) prices();
    if (data.step) showReview(Number(data.step));
    if (link.hash === '#booking') {
      if (dialog.open) dialog.close();
      choose(data.book || link.closest('[data-service]')?.dataset.service, data.doctor, data.row);
      window.lenis?.resize();
    }
  });
})();

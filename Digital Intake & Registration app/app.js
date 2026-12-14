/* Digital Intake & Registration - vanilla JS, data kept in localStorage */
(() => {
'use strict';

const KEY = 'digitalIntake.registrations.v1';

const PROGRAMMES = [
  'Youth Skills Development Programme',
  'Community Empowerment Initiative',
  'Educational Support Programme',
  'Entrepreneurship Development Workshop',
  'Women in Community Development Initiative'
];

const CATEGORIES = [
  'Skills & Employment',
  'Community Development',
  'Education',
  'Enterprise',
  'Gender & Empowerment'
];

const REGIONS = [
  'Erongo', 'Hardap', 'Karas', 'Kavango East', 'Kavango West',
  'Khomas', 'Kunene', 'Ohangwena', 'Omaheke', 'Omusati',
  'Oshana', 'Oshikoto', 'Otjozondjupa', 'Zambezi'
];

const STATUSES = [
  'Pending', 'Under Review', 'Approved', 'Rejected', 'Completed'
];

const COLORS = {
  'Pending': '#e0a82e',
  'Under Review': '#3b82c4',
  'Approved': '#2f9e6e',
  'Rejected': '#d14b4b',
  'Completed': '#7b8798'
};

const LABELS = {
  id: 'Registration ID',
  name: 'Full name',
  idNumber: 'ID number',
  gender: 'Gender',
  dob: 'Date of birth',
  phone: 'Phone',
  email: 'Email',
  town: 'Town',
  region: 'Region',
  address: 'Physical address',
  programme: 'Programme',
  category: 'Category',
  appDate: 'Application date',
  partDate: 'Intended participation',
  progLocation: 'Programme location',
  regType: 'Registration type',
  reason: 'Reason for applying',
  coordName: 'Coordinator',
  coordPhone: 'Coordinator phone',
  dept: 'Department / organisation',
  officer: 'Administrative officer',
  adminNotes: 'Admin notes',
  status: 'Status',
  remarks: 'Internal remarks'
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[c]));

const today = () =>
  new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);

const cls = s => 's-' + String(s || '').replace(/\s/g, '').toLowerCase();

const form = $('#regForm');

let editingId = null;
let pending = null;
let toastTimer;
let sort = { key: 'id', dir: 'asc' };

/* ---------- demonstration data ---------- */

function sample(n, o) {
  return Object.assign({
    id: 'REG-2026-000' + n,
    gender: '',
    dob: '',
    idNumber: '',
    address: '',
    officer: '',
    adminNotes: '',
    remarks: '',
    sample: true
  }, o);
}

function samples() {
  return [
    sample(1, {
      name: 'Ndapewa Shikongo',
      gender: 'Female',
      phone: '0811234501',
      email: 'ndapewa.s@example.com',
      town: 'Oshakati',
      region: 'Oshana',
      programme: PROGRAMMES[0],
      category: CATEGORIES[0],
      appDate: '2026-09-14',
      partDate: '2026-10-05',
      progLocation: 'Oshakati',
      regType: 'New Applicant',
      reason: 'I want practical skills to find work after finishing school.',
      coordName: 'Helena Amukwaya',
      coordPhone: '0612345001',
      dept: 'Northern Youth Office',
      status: 'Approved'
    }),

    sample(2, {
      name: 'Johannes Haufiku',
      gender: 'Male',
      phone: '0852345602',
      email: 'j.haufiku@example.com',
      town: 'Windhoek',
      region: 'Khomas',
      programme: PROGRAMMES[3],
      category: CATEGORIES[3],
      appDate: '2026-10-02',
      partDate: '2026-11-10',
      progLocation: 'Windhoek',
      regType: 'New Applicant',
      reason: 'I plan to start a small catering business and need training.',
      coordName: 'Martin Kandjii',
      coordPhone: '0612345002',
      dept: 'Enterprise Support Unit',
      status: 'Pending'
    }),

    sample(3, {
      name: 'Selma Nghipandulwa',
      gender: 'Female',
      phone: '0813456703',
      email: 'selma.n@example.com',
      town: 'Ondangwa',
      region: 'Oshana',
      programme: PROGRAMMES[4],
      category: CATEGORIES[4],
      appDate: '2026-10-20',
      partDate: '2026-11-15',
      progLocation: 'Ondangwa',
      regType: 'Returning Participant',
      reason: 'I completed the first course and want to mentor new members.',
      coordName: 'Helena Amukwaya',
      coordPhone: '0612345001',
      dept: 'Northern Youth Office',
      status: 'Under Review'
    }),

    sample(4, {
      name: 'Petrus Muvangua',
      gender: 'Male',
      phone: '0814567804',
      email: 'petrus.m@example.com',
      town: 'Rundu',
      region: 'Kavango East',
      programme: PROGRAMMES[2],
      category: CATEGORIES[2],
      appDate: '2026-08-25',
      partDate: '2026-09-15',
      progLocation: 'Rundu',
      regType: 'New Applicant',
      reason: 'I need learning support to finish Grade 12 subjects.',
      coordName: 'Teofilus Mbambo',
      coordPhone: '0662345004',
      dept: 'Education Outreach Team',
      status: 'Completed'
    }),

    sample(5, {
      name: 'Anna-Marie Beukes',
      gender: 'Female',
      phone: '0855678905',
      email: 'annamarie.b@example.com',
      town: 'Walvis Bay',
      region: 'Erongo',
      programme: PROGRAMMES[1],
      category: CATEGORIES[1],
      appDate: '2026-11-03',
      partDate: '2026-12-01',
      progLocation: 'Walvis Bay',
      regType: 'New Applicant',
      reason: 'I would like to help organise neighbourhood clean-up projects.',
      coordName: 'Martin Kandjii',
      coordPhone: '0612345002',
      dept: 'Community Projects Desk',
      status: 'Rejected',
      remarks: 'Programme intake full for this cycle.'
    })
  ];
}

/* ---------- storage ---------- */

function load() {
  try {
    const raw = localStorage.getItem(KEY);

    if (raw !== null) {
      const data = JSON.parse(raw);

      if (Array.isArray(data)) {
        return data;
      }
    }
  } catch (e) {
    console.error('Could not load saved records:', e);
  }

  return samples();
}

let records = load();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(records));
    return true;
  } catch (e) {
    console.error('Could not save records:', e);
    toast('Could not save: browser storage is unavailable or full.');
    return false;
  }
}

function nextId() {
  const max = records.reduce((m, r) => {
    const number = parseInt(String(r.id || '').split('-').pop(), 10) || 0;
    return Math.max(m, number);
  }, 0);

  let number = max + 1;
  let id;

  do {
    id = 'REG-' + new Date().getFullYear() + '-' +
      String(number).padStart(4, '0');
    number++;
  } while (records.some(r => r.id === id));

  return id;
}

/* ---------- helpers ---------- */

function toast(msg) {
  const t = $('#toast');

  t.textContent = msg;
  t.classList.add('show');

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    t.classList.remove('show');
  }, 3500);
}

function confirmBox(title, msg, okLabel, fn) {
  $('#cTitle').textContent = title;
  $('#cMsg').textContent = msg;
  $('#cOk').textContent = okLabel;

  pending = fn;
  $('#confirmDlg').showModal();
}

$('#confirmDlg').addEventListener('close', e => {
  if (e.target.returnValue === 'ok' && pending) {
    pending();
  }

  pending = null;
  e.target.returnValue = '';
});

function fillSelect(sel, items, first) {
  sel.innerHTML =
    (first !== undefined ? `<option value="">${esc(first)}</option>` : '') +
    items.map(i => `<option>${esc(i)}</option>`).join('');
}

function countBy(key, list = records) {
  const result = {};

  list.forEach(r => {
    const value = r[key] || 'Not specified';
    result[value] = (result[value] || 0) + 1;
  });

  return result;
}

/* ---------- validation ---------- */

/* Strict calendar-date validation.
   This rejects impossible dates such as 2026-02-31. */
function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(value + 'T00:00:00');

  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value;
}

/* Validate the YYMMDD date portion of an 11-digit ID number. */
function validIdDate(value) {
  if (!/^\d{11}$/.test(value)) {
    return false;
  }

  const year = 2000 + Number(value.slice(0, 2));
  const month = Number(value.slice(2, 4));
  const day = Number(value.slice(4, 6));

  const date = new Date(year, month - 1, day);

  return date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;
}

const phoneOk = value =>
  /^(?:\+264|0)(?:6\d|8\d)\d{6,7}$/.test(
    value.replace(/[\s()-]/g, '')
  );

function validate(d) {
  const errors = {};
  const currentDate = today();

  const need = (key, message) => {
    if (!d[key]) {
      errors[key] = message;
    }
  };

  need('name', 'Enter the applicant\'s full name.');

  if (d.name && !/^[\p{L}][\p{L}\s.'\u2019-]+$/u.test(d.name)) {
    errors.name =
      'Use letters, spaces, hyphens or apostrophes only (at least 2 characters).';
  }

  if (d.idNumber && !/^\d{11}$/.test(d.idNumber)) {
    errors.idNumber = 'An ID number must be exactly 11 digits.';
  } else if (d.idNumber && !validIdDate(d.idNumber)) {
    errors.idNumber =
      'The first six digits must contain a valid date (YYMMDD).';
  }

  if (d.dob) {
    if (!validDate(d.dob)) {
      errors.dob = 'Enter a valid date of birth.';
    } else if (d.dob > currentDate) {
      errors.dob = 'Date of birth cannot be in the future.';
    } else if (
      d.dob < String(Number(currentDate.slice(0, 4)) - 110) +
      currentDate.slice(4)
    ) {
      errors.dob = 'Date of birth is not realistic.';
    }
  }

  need('phone', 'Enter a phone number.');

  if (d.phone && !phoneOk(d.phone)) {
    errors.phone =
      'Use a Namibian number, e.g. 081 234 5678 or +264 81 234 5678.';
  }

  need('email', 'Enter an email address.');

  if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) {
    errors.email = 'Enter a valid email, e.g. name@example.com.';
  }

  need('town', 'Enter the town or residential location.');
  need('region', 'Select a region.');
  need('programme', 'Select a programme.');
  need('category', 'Select a category.');

  need('appDate', 'Enter the application date.');

  if (d.appDate && !validDate(d.appDate)) {
    errors.appDate = 'Enter a valid date.';
  } else if (d.appDate && d.appDate > currentDate) {
    errors.appDate = 'Application date cannot be in the future.';
  }

  need('partDate', 'Enter the intended participation date.');

  if (d.partDate && !validDate(d.partDate)) {
    errors.partDate = 'Enter a valid date.';
  } else if (
    d.partDate &&
    d.appDate &&
    validDate(d.appDate) &&
    d.partDate < d.appDate
  ) {
    errors.partDate =
      'Participation date cannot be before the application date.';
  } else if (
    d.partDate &&
    validDate(d.partDate) &&
    d.partDate >
      String(Number(currentDate.slice(0, 4)) + 5) +
      currentDate.slice(4)
  ) {
    errors.partDate =
      'Participation date is too far in the future (max 5 years).';
  }

  need('progLocation', 'Enter the programme location.');
  need('regType', 'Select a registration type.');
  need('reason', 'Tell us why the applicant is applying.');

  if (d.reason && d.reason.length < 10) {
    errors.reason =
      'Please give a little more detail (at least 10 characters).';
  }

  need('coordName', 'Enter the coordinator name.');
  need('coordPhone', 'Enter the coordinator contact number.');

  if (d.coordPhone && !phoneOk(d.coordPhone)) {
    errors.coordPhone =
      'Use a Namibian number, e.g. 061 234 567 or +264 61 234 567.';
  }

  need('dept', 'Enter the responsible department or organisation.');
  need('status', 'Select an application status.');

  if (!d.declaration) {
    errors.declaration =
      'Tick the declaration to confirm the information is accurate.';
  }

  /* Prevent duplicate applicants within the same programme. */
  if (!errors.email && !errors.programme) {
    const duplicate = records.find(r =>
      r.id !== editingId &&
      r.programme === d.programme &&
      (
        String(r.email || '').toLowerCase() ===
          String(d.email || '').toLowerCase() ||
        (
          d.idNumber &&
          r.idNumber &&
          r.idNumber === d.idNumber
        )
      )
    );

    if (duplicate) {
      errors.email =
        'This applicant is already registered for this programme (' +
        duplicate.id + ').';
    }
  }

  return errors;
}

function showErrors(errors) {
  $$('[name]', form).forEach(el => {
    const message = errors[el.name] || '';
    const span = $('#err-' + el.name);

    if (span) {
      span.textContent = message;
    }

    if (message) {
      el.setAttribute('aria-invalid', 'true');
    } else {
      el.removeAttribute('aria-invalid');
    }
  });

  const keys = Object.keys(errors);
  const box = $('#errSummary');

  if (!keys.length) {
    box.hidden = true;
    return;
  }

  box.innerHTML =
    `<strong>Please correct ${keys.length} field` +
    `${keys.length > 1 ? 's' : ''} before saving:</strong><ul>` +
    keys.map(key =>
      `<li><button type="button" data-focus="${key}">` +
      `${esc(errors[key])}</button></li>`
    ).join('') +
    '</ul>';

  box.hidden = false;
  box.focus();
}

$('#errSummary').addEventListener('click', e => {
  const key = e.target.dataset.focus;

  if (key) {
    $('[name="' + key + '"]', form).focus();
  }
});

form.addEventListener('input', e => {
  const el = e.target;
  const span = $('#err-' + el.name);

  if (span && span.textContent) {
    span.textContent = '';
    el.removeAttribute('aria-invalid');
  }
});

/* ---------- form handling ---------- */

function collect() {
  const data = {};

  $$('[name]', form).forEach(el => {
    data[el.name] =
      el.type === 'checkbox' ? el.checked : el.value.trim();
  });

  return data;
}

function resetForm() {
  editingId = null;
  form.reset();
  showErrors({});

  $('#h-form').textContent = 'New registration';
  $('#saveBtn').textContent = 'Save registration';
  $('#cancelEdit').hidden = true;

  $('#status').value = 'Pending';
  $('#appDate').value = today();
}

form.addEventListener('submit', e => {
  e.preventDefault();

  const data = collect();
  const errors = validate(data);

  $('#success').hidden = true;
  showErrors(errors);

  if (Object.keys(errors).length) {
    return;
  }

  delete data.declaration;

  /* Editing an existing record. */
  if (editingId) {
    const index = records.findIndex(r => r.id === editingId);

    if (index === -1) {
      toast('The record could not be found. Please refresh and try again.');
      return;
    }

    const previousRecord = records[index];

    const updatedRecord = Object.assign(
      {},
      previousRecord,
      data
    );

    /* An edited demo record becomes a normal user record. */
    delete updatedRecord.sample;

    records[index] = updatedRecord;

    if (!save()) {
      records[index] = previousRecord;
      return;
    }

    const savedId = editingId;

    toast('Registration ' + savedId + ' updated.');

    resetForm();
    render();
    location.hash = '#records';

    return;
  }

  /* Creating a new record. */
  const newRecord = Object.assign({
    id: nextId()
  }, data);

  records.push(newRecord);

  if (!save()) {
    records.pop();
    return;
  }

  resetForm();
  render();

  const success = $('#success');

  success.textContent =
    'Registration saved. Reference number: ' +
    newRecord.id + '.';

  success.hidden = false;
  success.focus();

  toast('Registration ' + newRecord.id + ' saved.');
});

$('#clearBtn').addEventListener('click', () => {
  resetForm();
});

$('#cancelEdit').addEventListener('click', () => {
  resetForm();
  location.hash = '#records';
});

$$('[data-new]').forEach(a => {
  a.addEventListener('click', () => {
    if (editingId) {
      resetForm();
    }
  });
});

/* ---------- dashboard ---------- */

function renderDash() {
  const counts = countBy('status');
  const total = records.length;

  const active = new Set(
    records
      .filter(r =>
        ['Pending', 'Under Review', 'Approved'].includes(r.status)
      )
      .map(r => r.programme)
  ).size;

  const card = (value, label, green) =>
    `<div class="card${green ? ' g' : ''}">` +
    `<b>${value}</b><span>${label}</span></div>`;

  $('#cards').innerHTML =
    card(total, 'Total registrations') +
    card(counts.Pending || 0, 'Pending applications') +
    card(counts.Approved || 0, 'Approved registrations', true) +
    card(counts.Rejected || 0, 'Rejected applications') +
    card(active, 'Active programmes', true);

  const bar = $('#statusBar');

  bar.setAttribute(
    'aria-label',
    total
      ? STATUSES.map(s => `${s}: ${counts[s] || 0}`).join(', ')
      : 'No registrations yet'
  );

  bar.innerHTML = total
    ? STATUSES
        .filter(s => counts[s])
        .map(s =>
          `<i style="width:${counts[s] / total * 100}%;` +
          `background:${COLORS[s]}" title="${s}: ${counts[s]}"></i>`
        )
        .join('')
    : '';

  $('#legend').innerHTML = STATUSES.map(s =>
    `<li><i style="background:${COLORS[s]}"></i>` +
    `${s}: <strong>${counts[s] || 0}</strong>` +
    `${total
      ? ' (' + Math.round((counts[s] || 0) / total * 100) + '%)'
      : ''
    }</li>`
  ).join('');
}

/* ---------- records table, search and sorting ---------- */

function filtered() {
  const query = $('#q').value.trim().toLowerCase();
  const programme = $('#fProg').value;
  const status = $('#fStatus').value;

  const key = sort.key;
  const multiplier = sort.dir === 'asc' ? 1 : -1;

  return records
    .filter(r =>
      (
        !query ||
        String(r.name || '').toLowerCase().includes(query) ||
        String(r.id || '').toLowerCase().includes(query)
      ) &&
      (!programme || r.programme === programme) &&
      (!status || r.status === status)
    )
    .sort((a, b) =>
      String(a[key] || '').localeCompare(String(b[key] || '')) *
      multiplier
    );
}

function renderTable() {
  const rows = filtered();
  const empty = $('#empty');

  $('#tbody').innerHTML = rows.map(r =>
    `<tr>
      <td data-label="Registration ID">
        ${esc(r.id)}${r.sample ? ' <small>(demo)</small>' : ''}
      </td>

      <td data-label="Applicant">${esc(r.name)}</td>
      <td data-label="Programme">${esc(r.programme)}</td>
      <td data-label="Location">${esc(r.progLocation)}</td>
      <td data-label="Application date">${esc(r.appDate)}</td>
      <td data-label="Coordinator">${esc(r.coordName)}</td>

      <td data-label="Status">
        <span class="badge ${cls(r.status)}">${esc(r.status)}</span>
      </td>

      <td data-label="Actions">
        <div class="rowact">
          <button class="btn small"
            data-act="view"
            data-id="${esc(r.id)}"
            aria-label="View ${esc(r.id)}">View</button>

          <button class="btn small"
            data-act="edit"
            data-id="${esc(r.id)}"
            aria-label="Edit ${esc(r.id)}">Edit</button>

          <button class="btn small warn"
            data-act="del"
            data-id="${esc(r.id)}"
            aria-label="Delete ${esc(r.id)}">Delete</button>
        </div>
      </td>
    </tr>`
  ).join('');

  $('.tablewrap').hidden = !rows.length;
  empty.hidden = !!rows.length;

  empty.innerHTML = records.length
    ? '<strong>No records match your search.</strong>' +
      '<p>Try a different name, programme or status.</p>'
    : '<strong>No registrations yet.</strong>' +
      '<p>Add the first participant to start building your records.</p>' +
      '<a class="btn primary" href="#form" ' +
      'style="text-decoration:none;display:inline-block">' +
      'New registration</a>';

  $('#count').textContent =
    `Showing ${rows.length} of ${records.length} record` +
    `${records.length === 1 ? '' : 's'}.`;

  $$('#tbl th').forEach(th => {
    const button = $('.sort', th);

    if (button) {
      th.setAttribute(
        'aria-sort',
        button.dataset.k === sort.key
          ? (sort.dir === 'asc' ? 'ascending' : 'descending')
          : 'none'
      );
    }
  });
}

/* ---------- reports ---------- */

function renderReports() {
  $('#repTotal').innerHTML =
    `Total applications received: <strong>${records.length}</strong>`;

  const table = (title, object) => {
    const rows = Object.entries(object)
      .sort((a, b) => b[1] - a[1])
      .map(([key, value]) =>
        `<tr><td>${esc(key)}</td><td>${value}</td></tr>`
      )
      .join('') ||
      '<tr><td colspan="2">No data</td></tr>';

    return `
      <div class="tablewrap">
        <table>
          <caption class="sr">${title}</caption>
          <thead>
            <tr>
              <th scope="col">${title}</th>
              <th scope="col">Count</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  };

  $('#repTables').innerHTML =
    table('By status', countBy('status')) +
    table('By programme', countBy('programme')) +
    table('By location', countBy('progLocation'));
}

/* ---------- main rendering ---------- */

function render() {
  renderDash();
  renderTable();
  renderReports();

  $('#demoBanner').hidden =
    !records.some(r => r.sample);

  const selectedProgramme = $('#fProg').value;

  fillSelect($('#fProg'), PROGRAMMES, 'All programmes');

  $('#fProg').value = selectedProgramme;
}

['#q', '#fProg', '#fStatus'].forEach(selector => {
  $(selector).addEventListener('input', renderTable);
});

$$('.sort').forEach(button => {
  button.addEventListener('click', () => {
    sort = {
      key: button.dataset.k,
      dir:
        sort.key === button.dataset.k && sort.dir === 'asc'
          ? 'desc'
          : 'asc'
    };

    renderTable();
  });
});

/* ---------- record actions ---------- */

$('#tbody').addEventListener('click', e => {
  const button = e.target.closest('button[data-act]');

  if (!button) {
    return;
  }

  const record = records.find(r => r.id === button.dataset.id);

  if (!record) {
    return;
  }

  /* View record. */
  if (button.dataset.act === 'view') {
    $('#vTitle').textContent = 'Registration ' + record.id;

    $('#vBody').innerHTML =
      '<dl>' +
      Object.keys(LABELS)
        .filter(key => record[key])
        .map(key =>
          `<dt>${LABELS[key]}</dt><dd>${esc(record[key])}</dd>`
        )
        .join('') +
      '</dl>';

    $('#viewDlg').showModal();
    return;
  }

  /* Edit record. */
  if (button.dataset.act === 'edit') {
    editingId = record.id;

    showErrors({});
    $('#success').hidden = true;

    $$('[name]', form).forEach(el => {
      if (el.type === 'checkbox') {
        el.checked = false;
      } else {
        el.value = record[el.name] ?? '';
      }
    });

    $('#h-form').textContent =
      'Edit registration ' + record.id;

    $('#saveBtn').textContent = 'Save changes';
    $('#cancelEdit').hidden = false;

    location.hash = '#form';
    return;
  }

  /* Delete record. */
  confirmBox(
    'Delete registration?',
    `This permanently removes ${record.id} (${record.name}). This cannot be undone.`,
    'Delete',
    () => {
      const previousRecords = records;

      records = records.filter(r => r.id !== record.id);

      if (!save()) {
        records = previousRecords;
        return;
      }

      render();
      toast('Registration ' + record.id + ' deleted.');
    }
  );
});

/* ---------- remove demonstration records ---------- */

$('#rmDemo').addEventListener('click', () => {
  confirmBox(
    'Remove demonstration data?',
    'All sample records will be deleted. Records you added yourself are kept.',
    'Remove demo data',
    () => {
      const previousRecords = records;

      records = records.filter(r => !r.sample);

      if (!save()) {
        records = previousRecords;
        return;
      }

      render();
      toast('Demonstration data removed.');
    }
  );
});

/* ---------- reset all records ---------- */

$('#resetAll').addEventListener('click', () => {
  confirmBox(
    'Delete all records?',
    'Every record stored in this browser will be permanently deleted.',
    'Delete all',
    () => {
      const previousRecords = records;

      records = [];

      if (!save()) {
        records = previousRecords;
        return;
      }

      resetForm();
      render();
      toast('All records deleted.');
    }
  );
});

/* ---------- CSV and JSON export ---------- */

function download(name, type, content) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');

  link.href = url;
  link.download = name;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 500);
}

/* Protect exported CSV values against spreadsheet formula injection. */
function csvCell(value) {
  let text = String(value ?? '');

  const startsWithFormula =
    /^[\s\u0000-\u001F]*[=+\-@]/.test(text);

  const startsWithControl =
    /^[\t\r\n]/.test(text);

  if (startsWithFormula || startsWithControl) {
    text = "'" + text;
  }

  if (/[",\r\n]/.test(text)) {
    text = '"' + text.replace(/"/g, '""') + '"';
  }

  return text;
}

function toCsv(list) {
  const columns = [
    'id',
    'name',
    'gender',
    'phone',
    'email',
    'town',
    'region',
    'programme',
    'category',
    'regType',
    'appDate',
    'partDate',
    'progLocation',
    'coordName',
    'coordPhone',
    'dept',
    'officer',
    'status'
  ];

  const header = columns
    .map(column => LABELS[column])
    .map(csvCell)
    .join(',');

  const rows = list.map(record =>
    columns.map(column => csvCell(record[column])).join(',')
  );

  return '\uFEFF' + [header, ...rows].join('\r\n');
}

$('#expCsv').addEventListener('click', () => {
  if (!records.length) {
    return toast('There are no records to export.');
  }

  download(
    'registrations-' + today() + '.csv',
    'text/csv;charset=utf-8',
    toCsv(records)
  );

  toast('CSV file downloaded.');
});

$('#expJson').addEventListener('click', () => {
  if (!records.length) {
    return toast('There are no records to export.');
  }

  download(
    'registrations-' + today() + '.json',
    'application/json',
    JSON.stringify({
      exportedAt: new Date().toISOString(),
      count: records.length,
      records
    }, null, 2)
  );

  toast('JSON file downloaded.');
});

/* ---------- routing and initialisation ---------- */

const VIEWS = [
  'dashboard',
  'form',
  'records',
  'reports'
];

function route() {
  let view = location.hash.slice(1);

  if (!VIEWS.includes(view)) {
    view = 'dashboard';
  }

  VIEWS.forEach(name => {
    $('#view-' + name).hidden = name !== view;
  });

  $$('nav a').forEach(link => {
    if (link.dataset.v === view) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  document.title =
    $('#view-' + view + ' h1').textContent +
    ' | Digital Intake & Registration';

  if (view !== 'form') {
    $('#success').hidden = true;
  }
}

window.addEventListener('hashchange', () => {
  route();
  $('#main').focus();
  window.scrollTo(0, 0);
});

/* Populate dropdowns. */
fillSelect($('#region'), REGIONS, 'Select region');
fillSelect($('#programme'), PROGRAMMES, 'Select programme');
fillSelect($('#category'), CATEGORIES, 'Select category');
fillSelect($('#status'), STATUSES);
fillSelect($('#fStatus'), STATUSES, 'All statuses');

/* Set date restrictions. */
$('#dob').max = today();
$('#appDate').max = today();

/* Start the application. */
resetForm();
render();
route();

})();
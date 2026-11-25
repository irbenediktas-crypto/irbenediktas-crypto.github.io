document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector(".php-email-form") || document.querySelector("#contact form");
  if (!form) return;

  
  const ensureFormStructure = () => {
    const containerRow = form.querySelector(".row") || form;
    const actionContainer =
      form.querySelector(".text-center") ||
      form.querySelector('button[type="submit"]')?.parentElement ||
      form;

    const ensureField = (config) => {
      let input = form.querySelector(`[name="${config.name}"]`);
      if (!input) {
        const col = document.createElement("div");
        col.className = config.colClass || "col-md-6";

        const label = document.createElement("label");
        label.className = "form-label small fw-semibold mb-1";
        label.htmlFor = config.id;
        label.textContent = config.label;

        input = document.createElement(config.tag || "input");
        input.id = config.id;
        input.name = config.name;
        input.className = "form-control";
        if (config.type) input.type = config.type;
        if (config.placeholder) input.placeholder = config.placeholder;
        if (config.min !== undefined) input.min = config.min;
        if (config.max !== undefined) input.max = config.max;
        if (config.step !== undefined) input.step = config.step;

        col.appendChild(label);
        col.appendChild(input);

       
        if (actionContainer.parentElement === containerRow) {
          containerRow.insertBefore(col, actionContainer);
        } else {
          containerRow.appendChild(col);
        }
      }

      
      let errorEl = input.parentElement.querySelector(".custom-error-msg");
      if (!errorEl) {
        errorEl = document.createElement("div");
        errorEl.className = "custom-error-msg text-danger small mt-1";
        errorEl.style.display = "none";
        input.parentElement.appendChild(errorEl);
      }

      return { input, errorEl };
    };

    
    const oldSubject = form.querySelector('[name="subject"]')?.closest('[class*="col-"]');
    const oldMessage = form.querySelector('[name="message"]')?.closest('[class*="col-"]');
    if (oldSubject) oldSubject.remove();
    if (oldMessage) oldMessage.remove();

    const nameField = ensureField({
      id: "field-name",
      name: "name",
      label: "Vardas",
      type: "text",
      placeholder: "Įveskite vardą",
      colClass: "col-md-6",
    });

    const surnameField = ensureField({
      id: "field-surname",
      name: "surname",
      label: "Pavardė",
      type: "text",
      placeholder: "Įveskite pavardę",
      colClass: "col-md-6",
    });

    const emailField = ensureField({
      id: "field-email",
      name: "email",
      label: "El. paštas",
      type: "email",
      placeholder: "vardas@pavyzdys.lt",
      colClass: "col-md-6",
    });

    const phoneField = ensureField({
      id: "field-phone",
      name: "phone",
      label: "Telefono numeris",
      type: "tel",
      placeholder: "+370 6xx xxxxx",
      colClass: "col-md-6",
    });

    const addressField = ensureField({
      id: "field-address",
      name: "address",
      label: "Adresas",
      type: "text",
      placeholder: "Įveskite adresą",
      colClass: "col-12",
    });

    const q1Field = ensureField({
      id: "field-q1",
      name: "q1",
      label: "1 vertinimo klausimas: Paslaugų kokybė (1–10)",
      type: "number",
      placeholder: "1–10",
      min: 1,
      max: 10,
      step: 1,
      colClass: "col-md-4",
    });

    const q2Field = ensureField({
      id: "field-q2",
      name: "q2",
      label: "2 vertinimo klausimas: Komunikacijos aiškumas (1–10)",
      type: "number",
      placeholder: "1–10",
      min: 1,
      max: 10,
      step: 1,
      colClass: "col-md-4",
    });

    const q3Field = ensureField({
      id: "field-q3",
      name: "q3",
      label: "3 vertinimo klausimas: Bendras įspūdis (1–10)",
      type: "number",
      placeholder: "1–10",
      min: 1,
      max: 10,
      step: 1,
      colClass: "col-md-4",
    });

    
    form.querySelectorAll(".loading, .error-message, .sent-message").forEach((el) => {
      el.style.display = "none";
    });

    // Mygtukas „Siųsti“
    let submitBtn = form.querySelector('button[type="submit"]');
    if (!submitBtn) {
      submitBtn = document.createElement("button");
      submitBtn.type = "submit";
      submitBtn.className = "btn btn-primary me-2";
      actionContainer.appendChild(submitBtn);
    }
    submitBtn.textContent = "Siųsti";
    submitBtn.disabled = true;

    // Mygtukas „Išvalyti“ (Papildoma užduotis 3.a)
    let clearBtn = form.querySelector("#clear-form-btn");
    if (!clearBtn) {
      clearBtn = document.createElement("button");
      clearBtn.type = "button";
      clearBtn.id = "clear-form-btn";
      clearBtn.className = "btn btn-outline-secondary ms-2";
      clearBtn.textContent = "Išvalyti";
      submitBtn.insertAdjacentElement("afterend", clearBtn);
    }

    // Rezultatų ir vidurkio blokas po forma (Privaloma užduotis 4.d ir 5)
    let resultBox = form.parentElement.querySelector("#custom-form-result");
    if (!resultBox) {
      resultBox = document.createElement("div");
      resultBox.id = "custom-form-result";
      resultBox.style.display = "none";
      form.insertAdjacentElement("afterend", resultBox);
    }

    return {
      nameField,
      surnameField,
      emailField,
      phoneField,
      addressField,
      q1Field,
      q2Field,
      q3Field,
      submitBtn,
      clearBtn,
      resultBox,
    };
  };

  const {
    nameField,
    surnameField,
    emailField,
    phoneField,
    addressField,
    q1Field,
    q2Field,
    q3Field,
    submitBtn,
    clearBtn,
    resultBox,
  } = ensureFormStructure();

  // Validacijos pagalbinės funkcijos (Papildoma užduotis 1)
  const lettersOnlyRegex = /^[A-Za-zĄČĘĖĮŠŲŪŽąčęėįšųūž]+$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const setFieldError = (fieldObj, message) => {
    if (message) {
      fieldObj.input.classList.add("is-invalid");
      fieldObj.input.style.borderColor = "#dc3545";
      fieldObj.errorEl.textContent = message;
      fieldObj.errorEl.style.display = "block";
      return false;
    } else {
      fieldObj.input.classList.remove("is-invalid");
      fieldObj.input.style.borderColor = "";
      fieldObj.errorEl.textContent = "";
      fieldObj.errorEl.style.display = "none";
      return true;
    }
  };

  
  const formatPhoneInput = (rawValue) => {
    let digits = rawValue.replace(/\D/g, "");

    if (!digits) {
      return "";
    }

    
    if (digits.startsWith("6")) {
      digits = "370" + digits;
    } else if (!digits.startsWith("370")) {
      
      if ("370".startsWith(digits)) {
        return "+" + digits;
      }
      digits = "370" + digits.replace(/^370/, "");
    }

    
    digits = digits.slice(0, 12);

    const country = digits.slice(0, 3); // 370
    const rest = digits.slice(3); // iki 9 skaitmenų (6xxxxxxxx)

    if (rest.length === 0) {
      return `+${country}`;
    }

    
    const normalizedRest = "6" + rest.slice(1).replace(/\D/g, "");
    const part1 = normalizedRest.slice(0, 3); // 6xx
    const part2 = normalizedRest.slice(3, 8); // xxxxx

    let formatted = `+${country} ${part1}`;
    if (part2.length > 0) {
      formatted += ` ${part2}`;
    }
    return formatted;
  };

  const validatePhone = (showError = true) => {
    const val = phoneField.input.value.trim();
    const ltPhoneRegex = /^\+370 6\d{2} \d{5}$/;

    if (!val) {
      return showError ? setFieldError(phoneField, "Telefono numeris yra privalomas.") : false;
    }
    if (!ltPhoneRegex.test(val)) {
      return showError
        ? setFieldError(phoneField, "Įveskite tinkamą lietuvišką numerį formatu +370 6xx xxxxx.")
        : false;
    }
    return showError ? setFieldError(phoneField, "") : true;
  };

  const validateName = (fieldObj, labelText, showError = true) => {
    const val = fieldObj.input.value.trim();
    if (!val) {
      return showError ? setFieldError(fieldObj, `${labelText} yra privalomas laukas.`) : false;
    }
    if (!lettersOnlyRegex.test(val)) {
      return showError
        ? setFieldError(fieldObj, `${labelText} gali sudaryti tik raidės.`)
        : false;
    }
    return showError ? setFieldError(fieldObj, "") : true;
  };

  const validateEmail = (showError = true) => {
    const val = emailField.input.value.trim();
    if (!val) {
      return showError ? setFieldError(emailField, "El. pašto adresas yra privalomas.") : false;
    }
    if (!emailRegex.test(val)) {
      return showError
        ? setFieldError(emailField, "Įveskite teisingą el. pašto adresą (pvz., vardas@domenas.lt).")
        : false;
    }
    return showError ? setFieldError(emailField, "") : true;
  };

  const validateAddress = (showError = true) => {
    const val = addressField.input.value.trim();
    if (!val) {
      return showError ? setFieldError(addressField, "Adresas yra privalomas laukas.") : false;
    }
    return showError ? setFieldError(addressField, "") : true;
  };

  const validateRating = (fieldObj, questionNumber, showError = true) => {
    const raw = fieldObj.input.value.trim();
    if (!raw) {
      return showError
        ? setFieldError(fieldObj, `${questionNumber} vertinimo klausimas yra privalomas (1–10).`)
        : false;
    }
    const num = Number(raw);
    if (!Number.isInteger(num) || num < 1 || num > 10) {
      return showError
        ? setFieldError(fieldObj, "Įvertinimas turi būti sveikas skaičius nuo 1 iki 10.")
        : false;
    }
    return showError ? setFieldError(fieldObj, "") : true;
  };

  
  const updateSubmitButtonState = () => {
    const allValid =
      validateName(nameField, "Vardas", false) &&
      validateName(surnameField, "Pavardė", false) &&
      validateEmail(false) &&
      validatePhone(false) &&
      validateAddress(false) &&
      validateRating(q1Field, 1, false) &&
      validateRating(q2Field, 2, false) &&
      validateRating(q3Field, 3, false);

    submitBtn.disabled = !allValid;
  };

  // Realaus laiko įvykių klausytojai
  nameField.input.addEventListener("input", () => {
    validateName(nameField, "Vardas", true);
    updateSubmitButtonState();
  });

  surnameField.input.addEventListener("input", () => {
    validateName(surnameField, "Pavardė", true);
    updateSubmitButtonState();
  });

  emailField.input.addEventListener("input", () => {
    validateEmail(true);
    updateSubmitButtonState();
  });

  phoneField.input.addEventListener("input", () => {
    phoneField.input.value = formatPhoneInput(phoneField.input.value);
    validatePhone(true);
    updateSubmitButtonState();
  });

  addressField.input.addEventListener("input", () => {
    validateAddress(true);
    updateSubmitButtonState();
  });

  [
    { field: q1Field, num: 1 },
    { field: q2Field, num: 2 },
    { field: q3Field, num: 3 },
  ].forEach(({ field, num }) => {
    field.input.addEventListener("input", () => {
      validateRating(field, num, true);
      updateSubmitButtonState();
    });
  });

  
  form.addEventListener("submit", (event) => {
    event.preventDefault(); 

    const isValid =
      validateName(nameField, "Vardas", true) &&
      validateName(surnameField, "Pavardė", true) &&
      validateEmail(true) &&
      validatePhone(true) &&
      validateAddress(true) &&
      validateRating(q1Field, 1, true) &&
      validateRating(q2Field, 2, true) &&
      validateRating(q3Field, 3, true);

    updateSubmitButtonState();
    if (!isValid) return;

    const q1 = Number(q1Field.input.value.trim());
    const q2 = Number(q2Field.input.value.trim());
    const q3 = Number(q3Field.input.value.trim());
    const average = Number(((q1 + q2 + q3) / 3).toFixed(2));

    
    const formDataObject = {
      vardas: nameField.input.value.trim(),
      pavarde: surnameField.input.value.trim(),
      elPastas: emailField.input.value.trim(),
      telefonoNumeris: phoneField.input.value.trim(),
      adresas: addressField.input.value.trim(),
      vertinimas1: q1,
      vertinimas2: q2,
      vertinimas3: q3,
      vidurkis: average,
    };

    
    console.log("Formos duomenų objektas:", formDataObject);

    
    resultBox.innerHTML = `
      <div class="mb-2">
        <div><strong>Vardas:</strong> ${formDataObject.vardas}</div>
        <div><strong>Pavardė:</strong> ${formDataObject.pavarde}</div>
        <div><strong>El. paštas:</strong> ${formDataObject.elPastas}</div>
        <div><strong>Tel. Numeris:</strong> ${formDataObject.telefonoNumeris}</div>
        <div><strong>Adresas:</strong> ${formDataObject.adresas}</div>
        <div><strong>1 vertinimo klausimas:</strong> ${formDataObject.vertinimas1}</div>
        <div><strong>2 vertinimo klausimas:</strong> ${formDataObject.vertinimas2}</div>
        <div><strong>3 vertinimo klausimas:</strong> ${formDataObject.vertinimas3}</div>
      </div>
      <hr class="my-2">
      <div><strong>${formDataObject.vardas} ${formDataObject.pavarde}:</strong> ${formDataObject.vidurkis}</div>
    `;
    resultBox.style.display = "block";
  });

  
  clearBtn.addEventListener("click", () => {
    form.reset();

    [
      nameField,
      surnameField,
      emailField,
      phoneField,
      addressField,
      q1Field,
      q2Field,
      q3Field,
    ].forEach((fieldObj) => {
      fieldObj.input.value = "";
      setFieldError(fieldObj, "");
    });

    resultBox.innerHTML = "";
    resultBox.style.display = "none";
    submitBtn.disabled = true;
  });
});
document.addEventListener("DOMContentLoaded", () => {
  const section = document.querySelector("#competencies");
  if (!section) return;

  const STORAGE_KEY = "cv_competencies_ld12_v1";
  const STATUSES = ["Planuojama", "Mokomasi", "Atlikta"];

  // 8 įgūdžiai iš jūsų competencies.html (20-80 XP; bendra suma = 350 XP >= 300 XP)
  const initialSkills = [
    { id: "ros2", title: "ROS 2 robotika", status: "Planuojama", xp: 40, icon: "bi-robot" },
    { id: "fpga", title: "FPGA sistemų projektavimas", status: "Planuojama", xp: 30, icon: "bi-cpu" },
    { id: "js-ui", title: "JavaScript sąsajos", status: "Mokomasi", xp: 50, icon: "bi-filetype-js" },
    { id: "simulink", title: "Simulink valdymo sistemos", status: "Mokomasi", xp: 40, icon: "bi-diagram-3" },
    { id: "matlab", title: "MatLab modeliavimas", status: "Atlikta", xp: 70, icon: "bi-graph-up" },
    { id: "autocad", title: "AutoCAD brėžiniai", status: "Atlikta", xp: 50, icon: "bi-bezier2" },
    { id: "kicad", title: "KiCad PCB dizainas", status: "Atlikta", xp: 40, icon: "bi-motherboard" },
    { id: "git", title: "Git & GitHub darbo eiga", status: "Atlikta", xp: 30, icon: "bi-git" },
  ];

  let skills = [];

  // Papildoma užduotis: būsenų išsaugojimas ir atkūrimas per localStorage
  function saveStatuses() {
    const map = {};
    skills.forEach((skill) => {
      map[skill.id] = skill.status;
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  }

  function loadStatuses() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return initialSkills.map((s) => ({ ...s }));
      const saved = JSON.parse(raw);
      return initialSkills.map((s) => ({
        ...s,
        status: STATUSES.includes(saved[s.id]) ? saved[s.id] : s.status,
      }));
    } catch {
      return initialSkills.map((s) => ({ ...s }));
    }
  }

  // Privaloma užduotis 3.b: lygio ir rango nustatymas pagal lentelę
  function getLevelData(xp) {
    if (xp < 50) return { level: 1, rank: "Pradedantysis", min: 0, max: 50, isMax: false };
    if (xp < 150) return { level: 2, rank: "Praktikantas", min: 50, max: 150, isMax: false };
    if (xp < 300) return { level: 3, rank: "Specialistas", min: 150, max: 300, isMax: false };
    return { level: 4, rank: "Profesionalas", min: 300, max: 300, isMax: true };
  }

  // Privaloma užduotis 1 & 2: kortelių generavimas ir būsenos keitimas
  function renderSkillCards() {
    const containers = {
      Planuojama: section.querySelector(".kanban-column--planned .kanban-cards"),
      Mokomasi: section.querySelector(".kanban-column--learning .kanban-cards"),
      Atlikta: section.querySelector(".kanban-column--done .kanban-cards"),
    };

    const counts = {
      Planuojama: 0,
      Mokomasi: 0,
      Atlikta: 0,
    };

    const badgeClasses = {
      Planuojama: "skill-badge--planned",
      Mokomasi: "skill-badge--learning",
      Atlikta: "skill-badge--done",
    };

    Object.values(containers).forEach((el) => {
      if (el) el.innerHTML = "";
    });

    skills.forEach((skill) => {
      const col = containers[skill.status];
      if (!col) return;

      counts[skill.status] += 1;

      const card = document.createElement("article");
      card.className = "skill-kanban-card";

      const options = STATUSES.map(
        (st) => `<option value="${st}" ${st === skill.status ? "selected" : ""}>${st}</option>`
      ).join("");

      card.innerHTML = `
        <div class="skill-kanban-card__icon"><i class="bi ${skill.icon}"></i></div>
        <div class="skill-kanban-card__content">
          <h4>${skill.title}</h4>
          <span class="skill-badge ${badgeClasses[skill.status]}">Būsena: ${skill.status}</span>
          <span class="skill-xp">XP: ${skill.xp}</span>
          <select class="skill-status-select" aria-label="Keisti būseną: ${skill.title}">
            ${options}
          </select>
        </div>
      `;

      const select = card.querySelector(".skill-status-select");
      select.addEventListener("change", (e) => {
        skill.status = e.target.value;
        saveStatuses();
        refreshModule();
      });

      col.appendChild(card);
    });

    const plannedCount = section.querySelector(".kanban-column--planned .kanban-column__count");
    const learningCount = section.querySelector(".kanban-column--learning .kanban-column__count");
    const doneCount = section.querySelector(".kanban-column--done .kanban-column__count");

    if (plannedCount) plannedCount.textContent = String(counts.Planuojama);
    if (learningCount) learningCount.textContent = String(counts.Mokomasi);
    if (doneCount) doneCount.textContent = String(counts.Atlikta);
  }

  // Privaloma užduotis 3, 4 & 5: XP, lygis, rangas, progreso juosta ir statistika
  function updateSummaryAndProgress() {
    const doneSkills = skills.filter((s) => s.status === "Atlikta");
    const totalXp = doneSkills.reduce((sum, s) => sum + s.xp, 0);
    const levelData = getLevelData(totalXp);

    const xpValueEl = section.querySelector(".xp-card--total .xp-card__value");
    const levelValueEl = section.querySelector(".xp-card--level .xp-card__value");
    const rankValueEl = section.querySelector(".xp-card--rank .xp-card__value");

    if (xpValueEl) xpValueEl.textContent = `${totalXp} XP`;
    if (levelValueEl) levelValueEl.textContent = String(levelData.level);
    if (rankValueEl) rankValueEl.textContent = levelData.rank;

    let percent = 100;
    let label = `Pasiektas maksimalus 4 lygis (≥300 XP)`;

    if (!levelData.isMax) {
      const range = levelData.max - levelData.min;
      const currentInRange = Math.max(0, totalXp - levelData.min);
      percent = Math.min(100, Math.max(0, Math.round((currentInRange / range) * 100)));
      label = `Progresas iki kito lygio (${levelData.min}–${levelData.max} XP)`;
    }

    const titleEl = section.querySelector(".xp-progress-box__title");
    const percentEl = section.querySelector(".xp-progress-box__percent");
    const fillEl = section.querySelector(".xp-progress-fill");
    const trackEl = section.querySelector(".xp-progress-track");

    if (titleEl) titleEl.textContent = label;
    if (percentEl) percentEl.textContent = `${percent}%`;
    if (fillEl) fillEl.style.width = `${percent}%`;
    if (trackEl) trackEl.setAttribute("aria-valuenow", String(percent));

    const statStrongEls = section.querySelectorAll(".skill-stats-bar .skill-stat-item strong");
    const totalCount = skills.length;
    const doneCount = doneSkills.length;
    const donePercent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

    if (statStrongEls[0]) statStrongEls[0].textContent = String(totalCount);
    if (statStrongEls[1]) statStrongEls[1].textContent = String(doneCount);
    if (statStrongEls[2]) statStrongEls[2].textContent = `${donePercent}%`;
  }

  function refreshModule() {
    renderSkillCards();
    updateSummaryAndProgress();
  }

  skills = loadStatuses();
  refreshModule();
});

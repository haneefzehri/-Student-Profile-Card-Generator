 let currentSkills = [];
  let studentCards = [];
  let cardIdCounter = 0;
  let pendingDeleteId = null;

  const bannerGradients = [
    'linear-gradient(135deg, #e8734a, #c45a30)',
    'linear-gradient(135deg, #3dd9b6, #20a882)',
    'linear-gradient(135deg, #9b7af0, #7050d0)',
    'linear-gradient(135deg, #f0b840, #d09020)',
    'linear-gradient(135deg, #50b0f0, #3080d0)',
    'linear-gradient(135deg, #f06080, #d04060)',
    'linear-gradient(135deg, #e8734a, #f0b840)',
    'linear-gradient(135deg, #3dd9b6, #50b0f0)',
  ];

  const skillColors = [
    { bg: 'rgba(232,115,74,0.12)', color: '#f09070', border: 'rgba(232,115,74,0.2)' },
    { bg: 'rgba(61,217,182,0.12)', color: '#5ee8c8', border: 'rgba(61,217,182,0.2)' },
    { bg: 'rgba(155,122,240,0.12)', color: '#b898f5', border: 'rgba(155,122,240,0.2)' },
    { bg: 'rgba(240,184,64,0.12)', color: '#f5c860', border: 'rgba(240,184,64,0.2)' },
    { bg: 'rgba(80,176,240,0.12)', color: '#70c0f5', border: 'rgba(80,176,240,0.2)' },
    { bg: 'rgba(240,96,128,0.12)', color: '#f58898', border: 'rgba(240,96,128,0.2)' },
  ];

  function createStudentData({
    firstName,
    lastName,
    age = 20,                          
    year = 'Junior',                    
    major,
    university = 'Not Specified',       
    gpa = 0,                             
    email = 'No email provided',         
    skills = [],                         
    bio = 'No bio available.'            
  }) {
    const fullName = `${firstName} ${lastName}`;
    const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

    return {
      firstName,
      lastName,
      age,
      year,
      major,
      university,
      gpa,
      email,
      skills,
      bio,

      ['profile' + '_' + 'id']: ++cardIdCounter,

      getFullName() {
        return fullName;
      },

      getInitials() {
        return initials;
      },

      getGpaLabel() {
        if (this.gpa >= 3.7) return { text: 'Excellent', color: '#3dd9b6' };
        if (this.gpa >= 3.0) return { text: 'Good', color: '#50b0f0' };
        if (this.gpa >= 2.0) return { text: 'Average', color: '#f0b840' };
        if (this.gpa > 0)    return { text: 'Below Avg', color: '#f06080' };
        return { text: 'N/A', color: '#5e6880' };
      },

      [`status_${this.gpa >= 3.0 ? 'honors' : 'regular'}`]: true
    };
  }

  function buildCardHTML(student, bannerGrad, skillColorMap) {
    const gpaInfo = student.getGpaLabel();
    const gpaPercent = Math.min((student.gpa / 4.0) * 100, 100);

    const skillsChips = student.skills.length > 0
      ? student.skills.map((skill, i) => {
          const sc = skillColorMap[i % skillColorMap.length];
          return `<span class="card-skill-chip" style="background:${sc.bg};color:${sc.color};border:1px solid ${sc.border};">${skill}</span>`;
        }).join('')
      : '<span style="font-size:12px;color:var(--fg-muted);font-style:italic;">No skills listed</span>';

    const bioSection = student.bio !== 'No bio available.'
      ? `<div class="card-bio">"${student.bio}"</div>`
      : '';

    return `
      <article class="profile-card" id="card-${student.profile_id}" data-id="${student.profile_id}">
        <div class="card-banner" style="background:${bannerGrad};"></div>
        <div class="card-avatar-wrap">
          <div class="card-avatar" style="background:${bannerGrad};">${student.getInitials()}</div>
          <div class="card-actions">
            <button class="card-action-btn delete-btn" onclick="requestDelete(${student.profile_id})" aria-label="Delete card" title="Delete">
              <i class="fas fa-trash-alt"></i>
            </button>
          </div>
        </div>
        <div class="card-body">
          <div class="card-name">${student.getFullName()}</div>
          <div class="card-major">${student.major} — ${student.year}</div>
          <div class="card-meta">
            <div class="card-meta-item"><i class="fas fa-building-columns"></i>${student.university}</div>
            <div class="card-meta-item"><i class="fas fa-calendar"></i>Age ${student.age}</div>
            <div class="card-meta-item"><i class="fas fa-envelope"></i>${student.email}</div>
          </div>
          ${student.gpa > 0 ? `
          <div class="card-gpa-section">
            <div class="card-gpa-label">
              <span>GPA</span>
              <strong style="color:${gpaInfo.color};">${student.gpa.toFixed(2)} / 4.0 — ${gpaInfo.text}</strong>
            </div>
            <div class="gpa-bar-track">
              <div class="gpa-bar-fill" style="width:${gpaPercent}%;background:${gpaInfo.color};"></div>
            </div>
          </div>` : ''}
          <div class="card-skills">${skillsChips}</div>
          ${bioSection}
        </div>
      </article>
    `;
  }

  function addSkill() {
    const input = document.getElementById('skillInput');
    const skill = input.value.trim();
    if (!skill) return;
    if (currentSkills.length >= 8) {
      showToast('Maximum 8 skills allowed', 'error');
      return;
    }
    if (currentSkills.some(s => s.toLowerCase() === skill.toLowerCase())) {
      showToast('Skill already added', 'error');
      return;
    }
    currentSkills.push(skill);
    renderSkillTags();
    input.value = '';
    input.focus();
  }

  function removeSkill(index) {
    currentSkills.splice(index, 1);
    renderSkillTags();
  }

  function renderSkillTags() {
    const container = document.getElementById('skillsTags');
    // Template literal for tag rendering
    container.innerHTML = currentSkills.map((s, i) => `
      <span class="skill-tag">
        ${s}
        <span class="remove-skill" onclick="removeSkill(${i})"><i class="fas fa-xmark"></i></span>
      </span>
    `).join('');
  }

  document.getElementById('skillInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSkill();
    }
  });

  function generateCard() {
    const firstName = document.getElementById('fname').value.trim();
    const lastName = document.getElementById('lname').value.trim();
    const major = document.getElementById('major').value.trim();

    // Validation
    if (!firstName) { showToast('Please enter a first name', 'error'); document.getElementById('fname').focus(); return; }
    if (!lastName)  { showToast('Please enter a last name', 'error'); document.getElementById('lname').focus(); return; }
    if (!major)    { showToast('Please enter a major', 'error'); document.getElementById('major').focus(); return; }

    const ageVal = document.getElementById('age').value;
    const gpaVal = document.getElementById('gpa').value;
    const emailVal = document.getElementById('email').value.trim();
    const bioVal = document.getElementById('bio').value.trim();

    if (emailVal && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      showToast('Please enter a valid email address', 'error');
      document.getElementById('email').focus();
      return;
    }

    const student = createStudentData({
      firstName,
      lastName,
      major,
      // These use DEFAULT PARAMETERS when omitted or empty:
      age: ageVal ? parseInt(ageVal) : undefined,
      year: document.getElementById('year').value,
      university: emailVal ? document.getElementById('university').value.trim() || undefined : undefined,
      gpa: gpaVal ? parseFloat(gpaVal) : undefined,
      email: emailVal || undefined,
      skills: [...currentSkills],
      bio: bioVal || undefined
    });

    const bannerGrad = bannerGradients[studentCards.length % bannerGradients.length];

    const cardHTML = buildCardHTML(student, bannerGrad, skillColors);

    studentCards.push(student);

    const grid = document.getElementById('cardsGrid');
    const empty = document.getElementById('emptyState');
    if (empty) empty.remove();

    grid.insertAdjacentHTML('afterbegin', cardHTML);
    updateCardCount();

    setTimeout(() => {
      const newCard = document.getElementById(`card-${student.profile_id}`);
      if (newCard) {
        const fill = newCard.querySelector('.gpa-bar-fill');
        if (fill) {
          const targetWidth = fill.style.width;
          fill.style.width = '0%';
          requestAnimationFrame(() => { fill.style.width = targetWidth; });
        }
      }
    }, 50);

    showToast(`Profile card for ${student.getFullName()} created!`, 'success');
  }

  function clearForm() {
    document.getElementById('studentForm').reset();
    currentSkills = [];
    renderSkillTags();
    document.getElementById('year').value = 'Junior';
    showToast('Form cleared', 'info');
  }

  function requestDelete(id) {
    pendingDeleteId = id;
    const student = studentCards.find(s => s.profile_id === id);
    if (student) {
      // Template literal in modal text
      document.getElementById('deleteModalText').textContent =
        `Are you sure you want to remove ${student.getFullName()}'s profile card? This action cannot be undone.`;
    }
    document.getElementById('deleteModal').classList.add('active');
  }

  function closeDeleteModal() {
    document.getElementById('deleteModal').classList.remove('active');
    pendingDeleteId = null;
  }

  function confirmDelete() {
    if (pendingDeleteId === null) return;
    const card = document.getElementById(`card-${pendingDeleteId}`);
    if (card) {
      card.style.transition = '0.3s ease';
      card.style.opacity = '0';
      card.style.transform = 'scale(0.9)';
      setTimeout(() => {
        card.remove();
        studentCards = studentCards.filter(s => s.profile_id !== pendingDeleteId);
        updateCardCount();
        if (studentCards.length === 0) showEmptyState();
      }, 300);
    }
    closeDeleteModal();
    showToast('Card deleted', 'error');
  }

  function showEmptyState() {
    const grid = document.getElementById('cardsGrid');
    grid.innerHTML = `
      <div class="empty-state" id="emptyState">
        <i class="fas fa-user-group"></i>
        <p>No profile cards yet.<br>Fill in the form and <strong>generate your first card</strong>.</p>
      </div>
    `;
  }

  function updateCardCount() {
    const count = studentCards.length;
    document.getElementById('cardCount').textContent = `${count} card${count !== 1 ? 's' : ''}`;
  }

  function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const icons = { success: 'fa-check-circle', error: 'fa-exclamation-circle', info: 'fa-info-circle' };
    const toast = document.createElement('div');
    toast.className = `toast-msg ${type}`;
    toast.innerHTML = `<i class="fas ${icons[type] || icons.info}"></i><span>${message}</span>`;
    container.appendChild(toast);
    toast.offsetHeight;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, 2800);
  }

  document.getElementById('deleteModal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeDeleteModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDeleteModal();
  });

const menuBtn = document.getElementById('menuBtn');
const navMenu = document.getElementById('navMenu');

if (menuBtn && navMenu) {
  const setOpen = (open) => {
    navMenu.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  };

  menuBtn.addEventListener('click', () => {
    setOpen(!navMenu.classList.contains('open'));
  });

  navMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setOpen(false));
  });
}

const revealElements = document.querySelectorAll('.reveal');

if (revealElements.length > 0) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealElements.forEach(el => observer.observe(el));
}

(function initAgendaForm() {
  const form = document.getElementById('agendaForm');
  if (!form) return;

  const WA_NUMBER = '56989331095';
  const nombre = document.getElementById('agendaNombre');
  const comuna = document.getElementById('agendaComuna');
  const comunaOtraWrap = document.getElementById('agendaComunaOtraWrap');
  const comunaOtra = document.getElementById('agendaComunaOtra');
  const motivo = document.getElementById('agendaMotivo');
  const motivoOtroWrap = document.getElementById('agendaMotivoOtroWrap');
  const motivoOtro = document.getElementById('agendaMotivoOtro');
  const sesiones = document.getElementById('agendaSesiones');
  const horario = document.getElementById('agendaHorario');
  const comentario = document.getElementById('agendaComentario');
  const modalidadFieldset = document.getElementById('agendaModalidad');
  const result = document.getElementById('agendaResult');
  const mensaje = document.getElementById('agendaMensaje');
  const waLink = document.getElementById('agendaWaLink');
  const copyBtn = document.getElementById('agendaCopyBtn');
  const editBtn = document.getElementById('agendaEditBtn');
  const copyStatus = document.getElementById('agendaCopyStatus');
  const formStatus = document.getElementById('agendaFormStatus');

  const setError = (field, errorId, message) => {
    const error = document.getElementById(errorId);
    if (field) field.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (!error) return;
    error.hidden = !message;
    error.textContent = message || '';
  };

  const clearErrors = () => {
    [
      [nombre, 'agendaNombreError'],
      [comuna, 'agendaComunaError'],
      [comunaOtra, 'agendaComunaOtraError'],
      [motivo, 'agendaMotivoError'],
      [motivoOtro, 'agendaMotivoOtroError'],
      [sesiones, 'agendaSesionesError'],
      [horario, 'agendaHorarioError']
    ].forEach(([field, errorId]) => setError(field, errorId, ''));
    if (modalidadFieldset) modalidadFieldset.removeAttribute('aria-invalid');
    setError(null, 'agendaModalidadError', '');
    formStatus.hidden = true;
    formStatus.textContent = '';
  };

  const toggleOtraComuna = () => {
    const show = comuna.value === 'Otra comuna';
    comunaOtraWrap.hidden = !show;
    comunaOtra.required = show;
    if (!show) {
      comunaOtra.value = '';
      setError(comunaOtra, 'agendaComunaOtraError', '');
    }
  };

  const toggleOtroMotivo = () => {
    const show = motivo.value === 'Otro motivo';
    motivoOtroWrap.hidden = !show;
    motivoOtro.required = show;
    if (!show) {
      motivoOtro.value = '';
      setError(motivoOtro, 'agendaMotivoOtroError', '');
    }
  };

  const selectedModalidad = () => {
    const checked = form.querySelector('input[name="modalidad"]:checked');
    return checked ? checked.value : '';
  };

  const composeMessage = () => {
    const comunaTexto = comuna.value === 'Otra comuna' ? comunaOtra.value.trim() : comuna.value;
    const motivoTexto = motivo.value === 'Otro motivo' ? motivoOtro.value.trim() : motivo.value;
    const comentarioTexto = comentario.value.trim();
    const lines = [
      'Hola StimKine, quiero pedir una hora.',
      '',
      'Nombre: ' + nombre.value.trim(),
      'Comuna: ' + comunaTexto,
      'Motivo de consulta: ' + motivoTexto,
      'Modalidad: ' + selectedModalidad(),
      'Número de sesiones: ' + sesiones.value,
      'Horario preferido: ' + horario.value + ' (lunes a viernes, 9:00 a 22:00)'
    ];
    if (comentarioTexto) lines.push('Comentario: ' + comentarioTexto);
    lines.push('', 'Quedo atento/a a su respuesta. Gracias.');
    return lines.join('\n');
  };

  const waUrl = (text) => 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text);

  const validate = () => {
    clearErrors();
    const problems = [];

    if (!nombre.value.trim()) {
      setError(nombre, 'agendaNombreError', 'Escribe tu nombre.');
      problems.push(nombre);
    }
    if (!comuna.value) {
      setError(comuna, 'agendaComunaError', 'Elige tu comuna.');
      problems.push(comuna);
    } else if (comuna.value === 'Otra comuna' && !comunaOtra.value.trim()) {
      setError(comunaOtra, 'agendaComunaOtraError', 'Escribe tu comuna.');
      problems.push(comunaOtra);
    }
    if (!motivo.value) {
      setError(motivo, 'agendaMotivoError', 'Elige un motivo de consulta.');
      problems.push(motivo);
    } else if (motivo.value === 'Otro motivo' && !motivoOtro.value.trim()) {
      setError(motivoOtro, 'agendaMotivoOtroError', 'Cuéntanos el motivo.');
      problems.push(motivoOtro);
    }
    if (!selectedModalidad()) {
      if (modalidadFieldset) modalidadFieldset.setAttribute('aria-invalid', 'true');
      setError(null, 'agendaModalidadError', 'Elige la modalidad.');
      const firstRadio = form.querySelector('input[name="modalidad"]');
      if (firstRadio) problems.push(firstRadio);
    }
    if (!sesiones.value) {
      setError(sesiones, 'agendaSesionesError', 'Elige el número de sesiones.');
      problems.push(sesiones);
    }
    if (!horario.value) {
      setError(horario, 'agendaHorarioError', 'Elige un horario preferido.');
      problems.push(horario);
    }

    if (problems.length) {
      formStatus.hidden = false;
      formStatus.textContent = 'Revisa los campos marcados para preparar el mensaje.';
      problems[0].focus();
      return false;
    }
    return true;
  };

  const copyMessage = async () => {
    const text = mensaje.value;
    copyStatus.textContent = '';
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        copyStatus.textContent = 'Mensaje copiado.';
        return;
      }
      throw new Error('clipboard-unavailable');
    } catch (err) {
      mensaje.focus();
      mensaje.select();
      mensaje.setSelectionRange(0, mensaje.value.length);
      let copied = false;
      try {
        copied = document.execCommand('copy');
      } catch (fallbackErr) {
        copied = false;
      }
      copyStatus.textContent = copied
        ? 'Mensaje copiado.'
        : 'No se pudo copiar automáticamente. Selecciona el texto y cópialo a mano.';
    }
  };

  comuna.addEventListener('change', toggleOtraComuna);
  motivo.addEventListener('change', toggleOtroMotivo);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validate()) return;
    const text = composeMessage();
    const url = waUrl(text);
    mensaje.value = text;
    waLink.href = url;
    form.hidden = true;
    result.hidden = false;
    copyStatus.textContent = '';
    result.scrollIntoView({ behavior: 'smooth', block: 'start' });
    copyBtn.focus();
    window.open(url, '_blank', 'noopener');
  });

  copyBtn.addEventListener('click', () => {
    copyMessage();
  });

  editBtn.addEventListener('click', () => {
    result.hidden = true;
    form.hidden = false;
    nombre.focus();
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  document.querySelectorAll('.help-pick').forEach((button) => {
    button.addEventListener('click', () => {
      const value = button.getAttribute('data-motivo');
      if (!value) return;
      motivo.value = value;
      toggleOtroMotivo();
      setError(motivo, 'agendaMotivoError', '');
      const agenda = document.getElementById('agenda');
      if (agenda) agenda.scrollIntoView({ behavior: 'smooth', block: 'start' });
      nombre.focus();
    });
  });

  const floatBtn = document.querySelector('.wa-float');
  const agendaSection = document.getElementById('agenda');
  const heroSection = document.querySelector('.hero');
  if (floatBtn && agendaSection) {
    let agendaInView = false;
    const updateFloat = () => {
      const pastHero = window.scrollY > ((heroSection && heroSection.offsetHeight) ? heroSection.offsetHeight * 0.35 : 180);
      floatBtn.hidden = agendaInView || !pastHero;
    };
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        agendaInView = entries.some((entry) => entry.isIntersecting);
        updateFloat();
      }, { threshold: 0.05 });
      observer.observe(agendaSection);
    }
    updateFloat();
    window.addEventListener('scroll', updateFloat, { passive: true });
    window.addEventListener('resize', updateFloat);
  }
})();

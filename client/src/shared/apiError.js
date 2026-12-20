function getSafeServerMessage(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return '';
  }

  const message = [data.detail, data.message, data.title]
    .find((value) => typeof value === 'string' && value.trim());

  if (!message || /\[object Object\]|exception|stack trace|traceback|sqlstate/i.test(message)) {
    return '';
  }

  return message.trim();
}

function getRequestPath(error) {
  return String(error?.config?.url || '').split('?')[0];
}

export function getApiErrorMessage(error, action = 'completar la solicitud') {
  const status = error?.response?.status;
  const requestPath = getRequestPath(error);

  if (status === 401 && requestPath.endsWith('/api/login')) {
    return 'El correo electrónico o la contraseña no son correctos.';
  }

  if (status === 401) {
    return 'Tu sesión ha caducado. Inicia sesión de nuevo.';
  }

  if (status === 403) {
    return 'No tienes permiso para realizar esta acción.';
  }

  if (status === 404) {
    return 'No se encontró el recurso solicitado. Actualiza la información e inténtalo de nuevo.';
  }

  if (status === 409) {
    return 'La información ha cambiado. Actualízala e inténtalo de nuevo.';
  }

  if (status === 422) {
    return 'Revisa los campos indicados en el formulario.';
  }

  if (status === 429) {
    return 'Hay demasiadas solicitudes. Espera un momento e inténtalo de nuevo.';
  }

  if (status >= 500) {
    return `El servidor no pudo ${action}. Inténtalo de nuevo más tarde.`;
  }

  if (!error?.response) {
    return 'No se pudo conectar con el servidor. Comprueba tu conexión e inténtalo de nuevo.';
  }

  return getSafeServerMessage(error.response.data)
    || `No se pudo ${action}. Comprueba la información e inténtalo de nuevo.`;
}

export function getApiFieldErrors(error) {
  const errors = error?.response?.data?.errors;

  if (!errors || typeof errors !== 'object' || Array.isArray(errors)) {
    return {};
  }

  return Object.entries(errors).reduce((fieldErrors, [field, value]) => {
    const messages = (Array.isArray(value) ? value : [value])
      .filter((message) => typeof message === 'string' && message.trim())
      .map((message) => message.trim());

    if (messages.length) {
      fieldErrors[field] = messages;
    }

    return fieldErrors;
  }, {});
}

// Submitting on change keeps the filter compact without an always-visible button.
export const initTaskStatusFilter = (): void => {
  const filterForms = document.querySelectorAll<HTMLFormElement>('[data-module="task-status-filter"]');

  filterForms.forEach(form => {
    const statusSelect = form.querySelector<HTMLSelectElement>('select[name="status"]');
    if (!statusSelect) {
      return;
    }

    statusSelect.addEventListener('change', () => {
      if (typeof form.requestSubmit === 'function') {
        form.requestSubmit();
        return;
      }

      form.submit();
    });
  });
};

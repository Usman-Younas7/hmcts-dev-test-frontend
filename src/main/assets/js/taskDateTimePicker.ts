type DatePickerElements = {
  dayInput: HTMLInputElement;
  monthInput: HTMLInputElement;
  yearInput: HTMLInputElement;
  toggle: HTMLButtonElement;
  panel: HTMLElement;
  label: HTMLElement;
  grid: HTMLElement;
  previousButton: HTMLButtonElement;
  nextButton: HTMLButtonElement;
};

type DatePickerState = {
  elements: DatePickerElements;
  visibleMonth: Date;
  selectedDate: Date | null;
};

const monthFormatter = new Intl.DateTimeFormat('en-GB', {
  month: 'long',
  year: 'numeric',
});

const dateLabelFormatter = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const isHtmlInputElement = (value: Element | null): value is HTMLInputElement => value instanceof HTMLInputElement;
const isHtmlButtonElement = (value: Element | null): value is HTMLButtonElement => value instanceof HTMLButtonElement;
const isHtmlElement = (value: Element | null): value is HTMLElement => value instanceof HTMLElement;

const parseIntegerValue = (value: string): number | null => {
  const trimmedValue = value.trim();
  if (!/^\d+$/.test(trimmedValue)) {
    return null;
  }

  const parsedValue = Number(trimmedValue);
  return Number.isInteger(parsedValue) ? parsedValue : null;
};

// Manual date fields remain the source of truth; the calendar just helps fill them in.
export const parseTaskDateParts = (day: string, month: string, year: string): Date | null => {
  const dayNumber = parseIntegerValue(day);
  const monthNumber = parseIntegerValue(month);
  const yearNumber = parseIntegerValue(year);

  if (dayNumber === null || monthNumber === null || yearNumber === null || year.trim().length !== 4) {
    return null;
  }

  const parsedDate = new Date(yearNumber, monthNumber - 1, dayNumber);
  if (
    parsedDate.getFullYear() !== yearNumber ||
    parsedDate.getMonth() !== monthNumber - 1 ||
    parsedDate.getDate() !== dayNumber
  ) {
    return null;
  }

  parsedDate.setHours(0, 0, 0, 0);
  return parsedDate;
};

const createMonthStart = (date: Date): Date => new Date(date.getFullYear(), date.getMonth(), 1);

const areSameDate = (firstDate: Date | null, secondDate: Date): boolean =>
  Boolean(
    firstDate &&
      firstDate.getFullYear() === secondDate.getFullYear() &&
      firstDate.getMonth() === secondDate.getMonth() &&
      firstDate.getDate() === secondDate.getDate()
  );

const updateDateInputs = (elements: DatePickerElements, selectedDate: Date): void => {
  elements.dayInput.value = selectedDate.getDate().toString();
  elements.monthInput.value = (selectedDate.getMonth() + 1).toString();
  elements.yearInput.value = selectedDate.getFullYear().toString();
};

const setDatePanelOpen = (state: DatePickerState, isOpen: boolean): void => {
  state.elements.panel.hidden = !isOpen;
  state.elements.toggle.setAttribute('aria-expanded', String(isOpen));
};

const renderDatePicker = (state: DatePickerState): void => {
  const { elements, selectedDate, visibleMonth } = state;
  elements.label.textContent = monthFormatter.format(visibleMonth);
  elements.grid.innerHTML = '';

  const firstDayInGrid = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
  const firstDayOffset = (firstDayInGrid.getDay() + 6) % 7;
  firstDayInGrid.setDate(firstDayInGrid.getDate() - firstDayOffset);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let weekIndex = 0; weekIndex < 6; weekIndex += 1) {
    const row = document.createElement('tr');
    row.className = 'govuk-table__row';

    for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
      const cell = document.createElement('td');
      cell.className = 'govuk-table__cell task-calendar__cell';

      const cellDate = new Date(firstDayInGrid);
      cellDate.setDate(firstDayInGrid.getDate() + weekIndex * 7 + dayIndex);

      const dayButton = document.createElement('button');
      dayButton.type = 'button';
      dayButton.className = 'task-calendar__day';
      dayButton.textContent = cellDate.getDate().toString();
      dayButton.setAttribute('aria-label', dateLabelFormatter.format(cellDate));
      dayButton.setAttribute('aria-pressed', String(areSameDate(selectedDate, cellDate)));

      if (cellDate.getMonth() !== visibleMonth.getMonth()) {
        dayButton.classList.add('task-calendar__day--outside-month');
      }

      if (areSameDate(selectedDate, cellDate)) {
        dayButton.classList.add('task-calendar__day--selected');
      }

      if (areSameDate(today, cellDate)) {
        dayButton.classList.add('task-calendar__day--today');
      }

      dayButton.addEventListener('click', () => {
        state.selectedDate = cellDate;
        state.visibleMonth = createMonthStart(cellDate);
        updateDateInputs(elements, cellDate);
        renderDatePicker(state);
        setDatePanelOpen(state, false);
        elements.toggle.focus();
      });

      cell.appendChild(dayButton);
      row.appendChild(cell);
    }

    elements.grid.appendChild(row);
  }
};

const syncDatePickerFromInputs = (state: DatePickerState): void => {
  const selectedDate = parseTaskDateParts(
    state.elements.dayInput.value,
    state.elements.monthInput.value,
    state.elements.yearInput.value
  );

  state.selectedDate = selectedDate;
  if (selectedDate) {
    state.visibleMonth = createMonthStart(selectedDate);
  }
  renderDatePicker(state);
};

const initialiseDatePicker = (moduleElement: HTMLElement): void => {
  const dayInput = moduleElement.querySelector('[data-date-input="day"]');
  const monthInput = moduleElement.querySelector('[data-date-input="month"]');
  const yearInput = moduleElement.querySelector('[data-date-input="year"]');
  const toggle = moduleElement.querySelector('[data-date-picker-toggle]');
  const panel = moduleElement.querySelector('[data-date-picker-panel]');
  const label = moduleElement.querySelector('[data-date-picker-label]');
  const grid = moduleElement.querySelector('[data-date-picker-grid]');
  const previousButton = moduleElement.querySelector('[data-date-picker-prev]');
  const nextButton = moduleElement.querySelector('[data-date-picker-next]');

  if (
    !isHtmlInputElement(dayInput) ||
    !isHtmlInputElement(monthInput) ||
    !isHtmlInputElement(yearInput) ||
    !isHtmlButtonElement(toggle) ||
    !isHtmlElement(panel) ||
    !isHtmlElement(label) ||
    !isHtmlElement(grid) ||
    !isHtmlButtonElement(previousButton) ||
    !isHtmlButtonElement(nextButton)
  ) {
    return;
  }

  const initialDate = parseTaskDateParts(dayInput.value, monthInput.value, yearInput.value);
  const state: DatePickerState = {
    elements: {
      dayInput,
      monthInput,
      yearInput,
      toggle,
      panel,
      label,
      grid,
      previousButton,
      nextButton,
    },
    visibleMonth: createMonthStart(initialDate ?? new Date()),
    selectedDate: initialDate,
  };

  renderDatePicker(state);

  toggle.addEventListener('click', () => {
    const shouldOpen = panel.hidden;
    if (shouldOpen) {
      // Re-read typed values before opening so the calendar stays in sync with manual edits.
      syncDatePickerFromInputs(state);
    }
    setDatePanelOpen(state, shouldOpen);
  });

  previousButton.addEventListener('click', () => {
    state.visibleMonth = new Date(state.visibleMonth.getFullYear(), state.visibleMonth.getMonth() - 1, 1);
    renderDatePicker(state);
  });

  nextButton.addEventListener('click', () => {
    state.visibleMonth = new Date(state.visibleMonth.getFullYear(), state.visibleMonth.getMonth() + 1, 1);
    renderDatePicker(state);
  });

  [dayInput, monthInput, yearInput].forEach(inputElement => {
    inputElement.addEventListener('input', () => {
      syncDatePickerFromInputs(state);
    });
  });
};

export const initTaskDateTimePicker = (): void => {
  if (typeof document === 'undefined') {
    return;
  }

  document.querySelectorAll<HTMLElement>('[data-module="task-date-picker"]').forEach(initialiseDatePicker);
};

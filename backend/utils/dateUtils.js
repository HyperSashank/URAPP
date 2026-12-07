
const formatDate = (date = new Date()) => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    throw new Error('Invalid date');
  }

  const year = parsedDate.getFullYear();
  const month = String(parsedDate.getMonth() + 1).padStart(2, '0');
  const day = String(parsedDate.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const isValidDate = (date) => {
  if (typeof date !== 'string') {
    return false;
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const [year, month, day] = date.split('-').map(Number);

  const parsedDate = new Date(year, month - 1, day);

  return (
    parsedDate.getFullYear() === year &&
    parsedDate.getMonth() === month - 1 &&
    parsedDate.getDate() === day
  );
};

const getToday = () => {
  return formatDate(new Date());
};

const getCurrentMonth = () => {
  return getToday().slice(0, 7);
};

const getDateRange = (startDate, endDate) => {
  if (!isValidDate(startDate) || !isValidDate(endDate)) {
    throw new Error('Invalid date range');
  }

  if (startDate > endDate) {
    throw new Error('Start date cannot be after end date');
  }

  return {
    startDate,
    endDate
  };
};

module.exports = {
  formatDate,
  isValidDate,
  getToday,
  getCurrentMonth,
  getDateRange
};

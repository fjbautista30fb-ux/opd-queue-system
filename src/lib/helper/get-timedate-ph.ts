export const getFormattedDatePH = () => {
  const currentDate = new Date();
  const dateInPh = new Date(
    currentDate.toLocaleString("en-US", { timeZone: "Asia/Manila" })
  )
    .toISOString()
    .slice(0, 19)
    .replace("T", " ");

  return dateInPh;
};

// The database stores UTC; show the local date as yyyy-MM-dd
export const toDate = (utc) =>
  new Date(`${utc.replace(' ', 'T')}Z`).toLocaleDateString('en-CA');
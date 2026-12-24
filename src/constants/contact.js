/** Site-wide contact  update here to change everywhere */
export const CONTACT = {
  phoneTel: "+27655325054",
  email: "loktioncode@gmail.com",
  address: "10 Bond Street, Midrand, 1685",
};

export const mailtoHref = (subject = "Project inquiry") =>
  `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}`;

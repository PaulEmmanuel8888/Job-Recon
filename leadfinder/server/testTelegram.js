import { matchesAlert, sendTelegram } from "./alerts.js";

const titles = [
  "Junior React Developer",
  "Freelance Node.js Engineer",
  "Senior Backend Engineer",
  "Marketing Manager",
  "Contract Tax Specialist",
  "Software Engineer Intern",
];

for (const title of titles) {
  console.log(`${title}: ${matchesAlert({ title })}`);
}

const result = await sendTelegram("Leadfinder test message");
console.log("sendTelegram result:", result);
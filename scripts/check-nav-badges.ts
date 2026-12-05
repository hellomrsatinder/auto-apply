import { getAdminNavBadges, getSystemAlerts } from "../src/lib/admin/navBadges";

Promise.all([getAdminNavBadges(), getSystemAlerts()])
  .then(([badges, systemAlerts]) => console.log(JSON.stringify({ badges, systemAlerts }, null, 2)))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });

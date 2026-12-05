import { getAdminNavBadges } from "../src/lib/admin/navBadges";

getAdminNavBadges()
  .then((badges) => console.log(JSON.stringify(badges, null, 2)))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });

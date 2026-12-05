import { runScraper } from "../src/lib/scraper";

runScraper(undefined, { force: true })
  .then((summary) => {
    console.log(JSON.stringify(summary, null, 2));
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });

/**
 * Scrapes all Ray Peat articles from raypeat.com
 * Saves each article as a plain text file in data/raw-articles/
 */

const ARTICLE_PATHS = [
  "/articles/articles/spanish-alzheimers.shtml",
  "/articles/articles/italian-salt.shtml",
  "/articles/articles/dark-side-of-stress-learned-helplessness.shtml",
  "/articles/articles/physiology-texts-and-the-real-world.shtml",
  "/articles/articles/cancer-disorder-energy.shtml",
  "/articles/articles/mitochondria-mortality.shtml",
  "/articles/articles/heart-hormones.shtml",
  "/articles/articles/the-cancer-matrix.shtml",
  "/articles/articles/serotonin-disease-aging-inflammation.shtml",
  "/articles/articles/cataracts-water-energy-light-aging.shtml",
  "/articles/articles/fatigue-aging-recuperation.shtml",
  "/articles/articles/meat-physiology-stress.shtml",
  "/articles/articles/multiple-sclerosis-hormone-related-brain-syndromes.shtml",
  "/articles/articles/prostate-cancer.shtml",
  "/articles/articles/growth-hormone.shtml",
  "/articles/articles/phosphate-activation-aging.shtml",
  "/articles/articles/rosacea-inflammation-aging.shtml",
  "/articles/articles/hot-flashes-energy-aging.shtml",
  "/articles/articles/multiple-sclerosis.shtml",
  "/articles/articles/edema-heart-failure-hypertension-sarcopenia.shtml",
  "/articles/articles/fats-functions-malfunctions.shtml",
  "/articles/articles/sugar-issues.shtml",
  "/articles/articles/glucose-sucrose-diabetes.shtml",
  "/articles/articles/cascara-energy-cancer-fda-laxative-abuse.shtml",
  "/articles/articles/osteoporosis-aging.shtml",
  "/articles/articles/regeneration-degeneration.shtml",
  "/articles/articles/pathological-science-general-electric.shtml",
  "/articles/articles/protective-co2-aging.shtml",
  "/articles/articles/genes-carbon-dioxide-adaptation.shtml",
  "/articles/articles/serotonin-depression-aggression.shtml",
  "/articles/articles/authoritarians.shtml",
  "/articles/articles/adaptive-substance.shtml",
  "/articles/articles/calcium.shtml",
  "/articles/articles/cholesterol-longevity.shtml",
  "/articles/articles/imprinting.shtml",
  "/articles/articles/estrogen-progesterone-cancer.shtml",
  "/articles/articles/natural-estrogens.shtml",
  "/articles/articles/tissue-bound-estrogen.shtml",
  "/articles/articles/unsuitablefats.shtml",
  "/articles/articles/fishoil.shtml",
  "/articles/articles/gelatin.shtml",
  "/articles/articles/glycemia.shtml",
  "/articles/articles/howdoyouknow.shtml",
  "/articles/articles/intelligence.shtml",
  "/articles/articles/intuitive-knowledge.shtml",
  "/articles/articles/lactate.shtml",
  "/articles/articles/milk.shtml",
  "/articles/articles/membranes.shtml",
  "/articles/articles/ms.shtml",
  "/articles/articles/progesterone-summaries.shtml",
  "/articles/articles/progesterone-deceptions.shtml",
  "/articles/articles/cancer-progesterone.shtml",
  "/articles/articles/co2.shtml",
  "/articles/articles/ru486.shtml",
  "/articles/articles/salt.shtml",
  "/articles/articles/stemcells.shtml",
  "/articles/articles/thyroid-insanities.shtml",
  "/articles/articles/hypothyroidism.shtml",
  "/articles/articles/water.shtml",
  "/articles/articles/unsaturatedfats.shtml",
  "/articles/aging/aging-estrogen-progesterone.shtml",
  "/articles/articles/aging-eyes.shtml",
  "/articles/aging/altitude-mortality.shtml",
  "/articles/articles/alzheimers.shtml",
  "/articles/articles/alzheimers2.shtml",
  "/articles/aging/aspirin-brain-cancer.shtml",
  "/articles/other/autonomic-systems.shtml",
  "/articles/aging/bleeding-clotting-cancer.shtml",
  "/articles/articles/tissue-destruction.shtml",
  "/articles/aging/bonedensity.shtml",
  "/articles/aging/breastcancer.shtml",
  "/articles/aging/madcow.shtml",
  "/articles/articles/caffeine.shtml",
  "/articles/articles/coconut-oil.shtml",
  "/articles/articles/diabetes.shtml",
  "/articles/aging/eclampsia.shtml",
  "/articles/articles/epilepsy-progesterone.shtml",
  "/articles/aging/estriol-des-ddt.shtml",
  "/articles/articles/estrogen-age-stress.shtml",
  "/articles/articles/estrogen-osteoporosis.shtml",
  "/articles/articles/fats-degeneration3.shtml",
  "/articles/nutrition/carrageenan.shtml",
  "/articles/articles/immunodeficiency.shtml",
  "/articles/articles/iron-dangers.shtml",
  "/articles/articles/leakiness.shtml",
  "/articles/articles/menopause.shtml",
  "/articles/nutrition/oils-in-context.shtml",
  "/articles/articles/osteoporosis.shtml",
  "/articles/articles/three-hormones.shtml",
  "/articles/aging/coronaryprogesterone.shtml",
  "/articles/articles/thyroid.shtml",
  "/articles/aging/transparency-cataracts.shtml",
  "/articles/aging/tryptophan-serotonin-aging.shtml",
  "/articles/articles/unsaturated-oils.shtml",
  "/articles/articles/vegetables.shtml",
  "/articles/articles/vitamin-e.shtml",
  "/articles/articles/william-blake.shtml",
];

const BASE_URL = "https://raypeat.com";
const OUT_DIR = "./data/raw-articles";

async function scrapeArticle(path: string): Promise<{ title: string; text: string } | null> {
  const url = `${BASE_URL}${path}`;
  try {
    const res = await fetch(url);
    if (!res.ok) {
      console.error(`  FAIL ${res.status}: ${url}`);
      return null;
    }
    const html = await res.text();

    // Extract title
    const titleMatch = html.match(/<title>(.*?)<\/title>/i);
    const title = titleMatch ? titleMatch[1].replace(/ - Ray Peat/i, "").trim() : path;

    // Strip HTML to get plain text
    // Remove script/style tags first
    let text = html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
      .replace(/<nav[^>]*>[\s\S]*?<\/nav>/gi, "")
      .replace(/<header[^>]*>[\s\S]*?<\/header>/gi, "")
      .replace(/<footer[^>]*>[\s\S]*?<\/footer>/gi, "");

    // Replace common HTML entities
    text = text
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&rsquo;/g, "'")
      .replace(/&lsquo;/g, "'")
      .replace(/&rdquo;/g, '"')
      .replace(/&ldquo;/g, '"')
      .replace(/&mdash;/g, "—")
      .replace(/&ndash;/g, "–")
      .replace(/&hellip;/g, "...");

    // Convert <br> and block elements to newlines
    text = text
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/?(p|div|h[1-6]|li|tr|blockquote)[^>]*>/gi, "\n");

    // Strip remaining HTML tags
    text = text.replace(/<[^>]+>/g, "");

    // Clean up whitespace
    text = text
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .join("\n");

    // Remove excessive newlines
    text = text.replace(/\n{3,}/g, "\n\n");

    return { title, text };
  } catch (err) {
    console.error(`  ERROR: ${url}`, err);
    return null;
  }
}

async function main() {
  const { mkdirSync, writeFileSync } = await import("fs");
  mkdirSync(OUT_DIR, { recursive: true });

  console.log(`Scraping ${ARTICLE_PATHS.length} articles from raypeat.com...\n`);

  let success = 0;
  let fail = 0;

  for (let i = 0; i < ARTICLE_PATHS.length; i++) {
    const path = ARTICLE_PATHS[i];
    const slug = path.split("/").pop()?.replace(".shtml", "") ?? `article-${i}`;

    process.stdout.write(`[${i + 1}/${ARTICLE_PATHS.length}] ${slug}...`);

    const result = await scrapeArticle(path);
    if (result) {
      const filename = `${OUT_DIR}/${slug}.txt`;
      const content = `TITLE: ${result.title}\nSOURCE: ${BASE_URL}${path}\n\n${result.text}`;
      writeFileSync(filename, content);
      console.log(` OK (${result.text.length} chars)`);
      success++;
    } else {
      fail++;
    }

    // Be nice to the server
    await new Promise((r) => setTimeout(r, 500));
  }

  console.log(`\nDone! ${success} scraped, ${fail} failed.`);
}

main();

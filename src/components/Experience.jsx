import { useEffect, useState } from "react";
import { Briefcase, CheckCircle2 } from "lucide-react";
import { GitHubCalendar } from "react-github-calendar";
import { useReveal } from "../hooks/useReveal";
import { experience } from "../content";

const USERNAME = "Dareel1502";

const CALENDAR_THEME = {
  light: ["#ebedf0", "#d97706"],
  dark: ["#27272a", "#f59e0b"],
};

/* Follows the data-theme attribute that your ThemeToggle sets */
function useSiteTheme() {
  const read = () =>
    document.documentElement.getAttribute("data-theme") === "light"
      ? "light"
      : "dark";
  const [theme, setTheme] = useState(read);

  useEffect(() => {
    const observer = new MutationObserver(() => setTheme(read()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  return theme;
}

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
  return response.json();
}

function useGitHubData(username) {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const api = `https://api.github.com/users/${username}`;

    Promise.all([
      getJson(api),
      getJson(`${api}/repos?per_page=100&sort=pushed`),
    ])
      .then(([user, repos]) => {
        const own = repos.filter((repo) => !repo.fork);

        const counts = {};
        own.forEach((repo) => {
          if (repo.language)
            counts[repo.language] = (counts[repo.language] || 0) + 1;
        });
        const total = Object.values(counts).reduce((a, b) => a + b, 0);

        setData({
          avatar: user.avatar_url,
          name: user.name || user.login,
          repoCount: user.public_repos,
          followers: user.followers,
          stars: own.reduce((sum, repo) => sum + repo.stargazers_count, 0),
          languages: Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([name, count]) => ({
              name,
              percent: Math.round((count / total) * 100),
            })),
          // Most starred first; ties keep the most recently pushed order
          topRepos: [...own]
            .sort((a, b) => b.stargazers_count - a.stargazers_count)
            .slice(0, 4),
        });
      })
      .catch(() => setFailed(true));
  }, [username]);

  return { data, failed };
}

/* Shades of the accent color for the language bar */
const SHADES = [
  "opacity-100",
  "opacity-75",
  "opacity-55",
  "opacity-35",
  "opacity-20",
];

const label = "font-mono text-[11px] uppercase tracking-wider text-faint";

function GitHubActivity() {
  const theme = useSiteTheme();
  const { data, failed } = useGitHubData(USERNAME);

  /* Zero counts are left out */
  const stats = data
    ? [
        ["Repositories", data.repoCount],
        ["Stars", data.stars],
        ["Followers", data.followers],
      ].filter(([, value]) => value > 0)
    : [];

  return (
    <div
      id="github"
      className="mt-12 overflow-hidden rounded-2xl border border-line bg-surface/95"
    >
      {/* Profile header */}
      <div className="flex flex-wrap items-center justify-between gap-5 border-b border-line p-6 sm:px-8">
        <div className="flex items-center gap-4">
          {data && (
            <img
              src={data.avatar}
              alt=""
              className="h-12 w-12 rounded-full border border-line"
            />
          )}
          <div>
            <h3 className="font-display text-xl text-text">GitHub Activity</h3>
            <p className="font-mono text-xs text-muted">@{USERNAME}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          {stats.map(([name, value]) => (
            <div key={name}>
              <p className="font-display text-2xl leading-none text-text">
                {value}
              </p>
              <p className={`mt-1 ${label}`}>{name}</p>
            </div>
          ))}
          <a
            href={`https://github.com/${USERNAME}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-line px-4 py-2 text-sm font-medium text-text transition-colors hover:border-accent hover:text-accent"
          >
            View profile ↗
          </a>
        </div>
      </div>

      {/* Contribution calendar */}
      <div className="overflow-x-auto p-6 sm:px-8 text-muted">
        <div className="mx-auto w-fit max-w-full">
          <GitHubCalendar
            username={USERNAME}
            colorScheme={theme}
            theme={CALENDAR_THEME}
            blockSize={12}
            blockMargin={4}
            blockRadius={3}
            fontSize={12}
            errorMessage="Couldn't load contributions right now."
          />
        </div>
      </div>

      {data && (
        <div className="grid border-t border-line lg:grid-cols-[1fr_2fr]">
          <div className="border-b border-line p-6 sm:px-8 lg:border-b-0 lg:border-r">
            <p className={label}>Languages by repository</p>
            <div
              className="mt-4 flex h-2 gap-0.5 overflow-hidden rounded-full"
              aria-hidden="true"
            >
              {data.languages.map(({ name, percent }, i) => (
                <span
                  key={name}
                  className={`bg-accent ${SHADES[i]}`}
                  style={{ flexGrow: percent }}
                />
              ))}
            </div>
            <ul className="mt-4 space-y-2">
              {data.languages.map(({ name, percent }, i) => (
                <li
                  key={name}
                  className="flex items-center gap-2 text-sm text-text"
                >
                  <span
                    className={`h-2 w-2 rounded-full bg-accent ${SHADES[i]}`}
                  />
                  {name}
                  <span className="ml-auto font-mono text-xs text-muted">
                    {percent}%
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 p-6 sm:px-8">
            <p className={label}>Featured repositories</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {data.topRepos.map((repo) => (
                <a
                  key={repo.id}
                  href={repo.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex min-w-0 flex-col rounded-xl border border-line bg-bg p-4 transition-colors hover:border-accent/60"
                >
                  <p className="flex items-center justify-between gap-2 text-sm font-semibold text-text">
                    <span className="truncate">{repo.name}</span>
                    <span className="text-faint group-hover:text-accent">
                      ↗
                    </span>
                  </p>
                  {repo.description && (
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                      {repo.description}
                    </p>
                  )}
                  <p className="mt-auto pt-3 font-mono text-[11px] text-faint">
                    {[
                      repo.language,
                      repo.stargazers_count > 0 && `★ ${repo.stargazers_count}`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {failed && (
        <p className="border-t border-line p-6 text-sm text-muted">
          Repository details are unavailable right now.
        </p>
      )}
    </div>
  );
}

export default function Experience() {
  const ref = useReveal();

  return (
    <section
      id="experience"
      ref={ref}
      className="reveal w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-20 sm:py-28 border-t border-line"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10">
        <div>
          <p className="font-mono text-xs text-accent mb-3">03 — Experience</p>
          <h2 className="font-display font-medium text-2xl sm:text-4xl text-text tracking-tight">
            Engineering & Automation Track Record
          </h2>
        </div>
        <span className="font-mono text-xs text-faint">
          PRODUCTION DELIVERY TIMELINE
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {experience.map((item, idx) => (
          <article
            key={`${item.role}-${item.period}`}
            className="rounded-2xl bg-surface/95 border border-line p-6 sm:p-8 flex flex-col justify-between gap-6 hover:border-accent/50 transition-colors"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-5">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-accent bg-accent/10 border border-accent/25 rounded-full px-3 py-1">
                  <Briefcase size={12} />
                  {item.period}
                </span>
                <span className="font-mono text-xs text-faint">0{idx + 1}</span>
              </div>

              <h3 className="font-display text-lg sm:text-xl text-text mb-1 leading-snug">
                {item.role}
              </h3>
              <p className="font-mono text-xs text-accent mb-4">
                {item.company}
              </p>

              <p className="text-sm text-muted leading-relaxed mb-5">
                {item.description}
              </p>
            </div>

            {item.highlights?.length > 0 && (
              <ul className="space-y-2.5 pt-4 border-t border-line">
                {item.highlights.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-muted leading-relaxed"
                  >
                    <CheckCircle2
                      size={15}
                      className="text-accent shrink-0 mt-0.5"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>

      <GitHubActivity />
    </section>
  );
}

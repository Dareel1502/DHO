import { useEffect, useState } from "react";
import { Briefcase, CheckCircle2 } from "lucide-react";
import { GitHubCalendar } from "react-github-calendar";
import { useReveal } from "../hooks/useReveal";
import { experience } from "../content";

const USERNAME = "Dareel1502";

const CALENDAR_THEME = {
  light: ["#ebedf0", "#216e39"],
  dark: ["#1f2430", "#39d353"],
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

const card = "rounded-2xl border border-line bg-surface/95 p-6";

function GitHubActivity() {
  const theme = useSiteTheme();
  const { data, failed } = useGitHubData(USERNAME);

  return (
    <div id="github" className="mt-12 space-y-6">
      <h3 className="font-display font-medium text-xl sm:text-2xl text-text tracking-tight">
        GitHub Activity
      </h3>

      <div className={`${card} overflow-x-auto text-text`}>
        <GitHubCalendar
          username={USERNAME}
          colorScheme={theme}
          theme={CALENDAR_THEME}
          blockSize={11}
          blockMargin={3}
          fontSize={12}
          errorMessage="Couldn't load contributions right now."
        />
      </div>

      {data && (
        <>
          <div className="grid grid-cols-3 gap-3 sm:gap-6">
            {[
              ["Public repos", data.repoCount],
              ["Stars earned", data.stars],
              ["Followers", data.followers],
            ].map(([label, value]) => (
              <div key={label} className={`${card} !px-2 text-center`}>
                <p className="font-display text-2xl text-accent">{value}</p>
                <p className="font-mono text-xs text-muted">{label}</p>
              </div>
            ))}
          </div>

          <div className={card}>
            <h4 className="mb-3 font-display text-lg text-text">
              Top languages (by repo)
            </h4>
            {data.languages.map(({ name, percent }) => (
              <div key={name} className="mb-2">
                <div className="flex justify-between font-mono text-xs text-muted">
                  <span>{name}</span>
                  <span>{percent}%</span>
                </div>
                <div className="mt-1 h-1.5 rounded-full border border-line">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {data.topRepos.map((repo) => (
              <a
                key={repo.id}
                href={repo.html_url}
                target="_blank"
                rel="noreferrer"
                className={`${card} transition-colors hover:border-accent/50`}
              >
                <p className="font-semibold text-text">{repo.name}</p>
                <p className="mt-1 text-sm text-muted">
                  {repo.description || "No description yet."}
                </p>
                <p className="mt-2 font-mono text-xs text-muted">
                  {repo.language} · ★ {repo.stargazers_count}
                </p>
              </a>
            ))}
          </div>
        </>
      )}

      {failed && (
        <p className="text-sm text-muted">
          Repository details are unavailable right now.
        </p>
      )}

      <a
        href={`https://github.com/${USERNAME}`}
        target="_blank"
        rel="noreferrer"
        className="inline-block font-mono text-sm text-accent hover:underline"
      >
        View my GitHub profile →
      </a>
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

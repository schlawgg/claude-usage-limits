# usage-limits

A Claude Code mod that shows your Claude usage limits right above the prompt box: the current 5-hour session window and the weekly window, each with a progress bar, the percent used and the time until it resets. A short version (`5г 32% · Тиж 11%`) also goes to the status line. Bars turn yellow at 70% and red at 90%. The figures are the ones Anthropic reports with each response, so they appear after the first reply and only on a Claude subscription (Pro/Max). Labels are in Ukrainian.

```
Сесія (5 год)  ███░░░░░░░ 32% · скид. через 2г 14хв
Тиждень        █░░░░░░░░░ 11% · скид. через 4д 6г
```

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install usage-limits --marketplace schlawgg/claude-usage-limits
```

From a shell:

```bash
claude plugin install usage-limits --marketplace schlawgg/claude-usage-limits
```

In the Claude desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `schlawgg/claude-usage-limits`, then Add plugin.

Answer `y` to add the marketplace, then pick the user scope so the mod loads in every session.

## License

MIT

export const cssVars = <K extends `--${string}`>(
  vars: Record<K, string>
): React.CSSProperties => Object.assign({}, vars);

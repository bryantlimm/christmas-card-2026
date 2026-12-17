// A very soft snowfall behind every page.
export default function Decor() {
  return (
    <div className="snow" aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            width: `${3 + (i % 4)}px`,
            height: `${3 + (i % 4)}px`,
            animationDuration: `${14 + ((i * 5) % 11)}s`,
            animationDelay: `-${(i * 13) % 23}s`,
          }}
        />
      ))}
    </div>
  );
}

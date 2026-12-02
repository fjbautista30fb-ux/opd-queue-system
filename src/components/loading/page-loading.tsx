export default function PageLoading({
  text = "Loading...",
}: {
  text?: string;
}) {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="flex gap-2">
          <div className="h-3 w-3 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]"></div>
          <div className="h-3 w-3 rounded-full bg-primary animate-bounce [animation-delay:-0.15s]"></div>
        </div>
        <p className="text-sm text-gray-600">{text}</p>
      </div>
    </div>
  );
}

export default function InventorySpecsView({ title, data }) {
  if (!data) return null;

  const isArray = Array.isArray(data);

  const entries = isArray
    ? data.filter((i) => i?.title || i?.key || i?.label)
    : Object.entries(data).filter(([_, v]) => v);

  if (entries.length === 0) return null;

  return (
    <section className="mx-4 my-6 sm:m-8">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 sm:text-xl">
        {title}
      </h3>

      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <div className="divide-y divide-gray-200">
          {entries.map((item, idx) => {
            const label = isArray
              ? (item.title ?? item.key ?? item.label)
              : item[0];

            const value = isArray ? (item.value ?? item.name ?? '—') : item[1];

            return (
              <div
                key={idx}
                className="flex flex-col gap-0.5 px-4 py-3 bg-white transition hover:bg-gray-50 sm:flex-row sm:justify-between sm:gap-4 sm:px-6 sm:py-4"
              >
                <span className="text-sm text-gray-500 sm:text-gray-700">
                  {label}
                </span>
                <span className="text-sm font-medium text-gray-900 sm:text-right">
                  {value}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

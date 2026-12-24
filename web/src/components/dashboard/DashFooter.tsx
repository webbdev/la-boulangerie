/** Bottom line of each dashboard page: what the data is as of, and the sample data label. */
export function DashFooter({ children }: { children: React.ReactNode }) {
  return (
    <footer className="px-[max(5vw,16px)] pt-6 pb-10 text-[14px]">
      <div className="wrap flex flex-col gap-1 sm:flex-row sm:justify-between">
        <p>{children}</p>
        <p>
          <strong className="font-normal">Sample data</strong> for a portfolio project
        </p>
      </div>
    </footer>
  );
}

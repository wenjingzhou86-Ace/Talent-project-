import PageHeader from "../../../components/PageHeader";

export default function EmployeePage({
  params,
}: {
  params: { id: string };
}) {
  return (
    <>
      <PageHeader
        title="Employee Profile"
        subtitle={`Employee ID: ${params.id}`}
      />
      <div className="placeholder-card">
        Employee profile placeholder — no logic yet.
      </div>
    </>
  );
}

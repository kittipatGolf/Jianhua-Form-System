import { USE_MOCK } from "@/lib/api";

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center p-8">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 p-8 text-center shadow-sm">
        <h1 className="text-2xl font-semibold">Jianhua Form System</h1>
        <p className="mt-2 text-gray-500">พร้อมเริ่มพัฒนา UI</p>
        <span className="mt-6 inline-block rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-600">
          API: {USE_MOCK ? "mock data" : "PHP backend"}
        </span>
      </div>
    </main>
  );
}

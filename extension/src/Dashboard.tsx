import { useEffect, useState } from "react";

function Dashboard() {
  const [jobs, setJobs] = useState<
    { title: string; company: string; status: string }[]
  >([]);

  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [status, setStatus] = useState("Applied");
  const [search, setSearch] = useState("");
  const [resume, setResume] = useState<File | null>(null);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/jobs")
      .then((response) => response.json())
      .then((data) => setJobs(data));
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-10">
      <h1 className="text-4xl font-bold mb-8">
        Job Hunter Dashboard
      </h1>

      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gray-800 p-6 rounded-xl">
          <h2 className="text-2xl font-semibold mb-2">
            Jobs Applied
          </h2>
          <p className="text-4xl text-blue-400">
            {jobs.length}
          </p>
        </div>

        <div className="bg-gray-800 p-6 rounded-xl">
          <h2 className="text-2xl font-semibold mb-2">
            Interviews
          </h2>
          <p className="text-4xl text-green-400">
            3
          </p>
        </div>

        <div className="bg-gray-800 p-6 rounded-xl">
          <h2 className="text-2xl font-semibold mb-2">
            Saved Jobs
          </h2>
          <p className="text-4xl text-yellow-400">
            8
          </p>
        </div>
      </div>

      {/* Add Job Section */}
      <div className="bg-gray-800 p-6 rounded-xl mt-10 mb-8">
        <h2 className="text-2xl font-semibold mb-4">
          Add New Job
        </h2>

        <div className="flex gap-4">
          <input
            type="text"
            placeholder="Job Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="flex-1 p-3 rounded text-black"
          />

          <input
            type="text"
            placeholder="Company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="flex-1 p-3 rounded text-black"
          />

          <select
  value={status}
  onChange={(e) => setStatus(e.target.value)}
  className="p-3 rounded text-black"
>
  <option value="Applied">Applied</option>
  <option value="Interview">Interview</option>
  <option value="Rejected">Rejected</option>
  <option value="Offer">Offer</option>
</select>

<input
  type="file"
  accept=".pdf,.doc,.docx"
  onChange={(e) => {
    if (e.target.files && e.target.files[0]) {
      setResume(e.target.files[0]);
    }
  }}
  className="p-3 rounded bg-white text-black"
/>
          <button
            onClick={async () => {
              if (!title || !company) return;

              const response = await fetch(
                "http://127.0.0.1:8000/add-job",
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    title,
                    company,
                    status,
                    resume: resume ? resume.name : "",
                  }),
                }
              );

              const data = await response.json();
              console.log(data);

              setTitle("");
              setCompany("");
              setStatus("Applied");
              setResume(null);

              fetch("http://127.0.0.1:8000/jobs")
                .then((response) => response.json())
                .then((data) => setJobs(data));
            }}
            className="bg-blue-600 px-6 rounded hover:bg-blue-700"
          >
            Add
          </button>
        </div>
      </div>

      {/* Recent Applications */}
      <div className="mt-10 bg-gray-800 p-6 rounded-xl">
        <h2 className="text-2xl font-semibold mb-4">
          Recent Applications
        </h2>

        <input
  type="text"
  placeholder="Search by Job Title or Company"
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  className="w-full p-3 rounded text-black mb-4"
/>

        <div className="space-y-4">
          {jobs
  .filter(
    (job) =>
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      job.company.toLowerCase().includes(search.toLowerCase())
  )
  .map((job, index) => (
            <div
              key={index}
              className="bg-gray-700 p-4 rounded-lg flex justify-between"
            >
              <div>
                <h3 className="font-bold">
                  {job.title}
                </h3>
                <p className="text-gray-300">
                  {job.company}
                </p>
              </div>

              <div className="flex gap-4 items-center">
  <span
    className={
      job.status === "Applied"
        ? "text-green-400"
        : job.status === "Interview"
        ? "text-yellow-400"
        : "text-red-400"
    }
  >
    {job.status}
  </span>

  <button
    onClick={async () => {
      await fetch(`http://127.0.0.1:8000/delete-job/${job.title}`, {
        method: "DELETE",
      });

      setJobs(jobs.filter((j) => j.title !== job.title));
    }}
    className="bg-red-500 px-4 py-2 rounded hover:bg-red-600"
  >
    Delete
  </button>
</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
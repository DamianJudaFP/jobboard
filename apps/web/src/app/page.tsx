import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl md:text-6xl">
            Find Your Next
            <span className="text-primary-600"> Career Move</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600">
            Connect with top employers and discover opportunities that match your
            skills. Whether you&apos;re hiring or looking for work, JobBoard makes it
            simple.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link
              href="/jobs"
              className="rounded-lg bg-primary-600 px-6 py-3 text-sm font-medium text-white hover:bg-primary-700"
            >
              Browse Jobs
            </Link>
            <Link
              href="/register"
              className="rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Post a Job
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold text-gray-900">
            How It Works
          </h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            <div className="rounded-lg bg-white p-8 shadow-sm">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary-100 text-xl font-bold text-primary-600">
                1
              </div>
              <h3 className="text-lg font-semibold text-gray-900">
                Create Your Account
              </h3>
              <p className="mt-2 text-gray-600">
                Sign up as an employer to post jobs, or as a candidate to start
                applying.
              </p>
            </div>
            <div className="rounded-lg bg-white p-8 shadow-sm">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary-100 text-xl font-bold text-primary-600">
                2
              </div>
              <h3 className="text-lg font-semibold text-gray-900">
                Search & Discover
              </h3>
              <p className="mt-2 text-gray-600">
                Browse through listings, filter by type, experience level, and work
                mode to find the perfect match.
              </p>
            </div>
            <div className="rounded-lg bg-white p-8 shadow-sm">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary-100 text-xl font-bold text-primary-600">
                3
              </div>
              <h3 className="text-lg font-semibold text-gray-900">
                Apply & Connect
              </h3>
              <p className="mt-2 text-gray-600">
                Submit your application with a cover letter and track your progress
                through the hiring pipeline.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

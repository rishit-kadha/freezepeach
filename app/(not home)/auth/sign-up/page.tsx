"use client"

import React from "react"
import Link from "next/link"

const SignUp = () => {
  const [error, setError] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(false)

  return (
    <section className="w-full min-h-screen flex flex-col p-4 space-y-8 items-center">
      <div className="flex flex-col items-center justify-center">
        <p className="text-roboto mt-2 text-gray-400">
          Discontinued prototype for the former FreezePeach social network. This archive does not power the current service at https://www.freezepeach.in/.
        </p>
      </div>

      <div>
        <h1 className="text-pacifico text-4xl text-[#F4A896] text-center">
          <span className="text-[#8ECDF2]">Freeze</span>Peach
        </h1>

        <form
          className="flex flex-col space-y-4 mt-4"
          onSubmit={async (e) => {
            e.preventDefault()
            if (loading) return

            setError(null)
            setLoading(true)

            const form = e.currentTarget
            const email = form.email.value.trim()
            const password = form.password.value

            // ---- CLIENT CHECKS ----

            if (!email.includes("@")) {
              setError("Please enter a valid email")
              setLoading(false)
              return
            }

            if (password.length < 8) {
              setError("Password must be at least 8 characters")
              setLoading(false)
              return
            }

            // ---- API CALL ----

            try {
              const res = await fetch("/api/auth/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
              })

              if (res.ok) {
                // Auth cookie already set by server
                window.location.href = "/"
                return
              }

              if (res.status === 409) {
                setError("An account with this email already exists")
                setLoading(false)
                return
              }

              setError("Something went wrong. Please try again.")
            } catch {
              setError("Network error. Check your connection.")
            } finally {
              setLoading(false)
            }
          }}
        >
          <input
            type="email"
            name="email"
            required
            placeholder="email"
            className="p-1 border border-gray-300 rounded-sm"
          />

          <input
            type="password"
            name="password"
            required
            placeholder="password"
            className="p-1 border border-gray-300 rounded-sm"
          />

          {error && (
            <p className="text-red-500 text-sm text-center">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="bg-[#F4A896] text-white p-2 rounded-sm disabled:opacity-60"
          >
            {loading ? "Signing up..." : "Sign Up"}
          </button>

          <div className="flex items-center gap-3 w-full my-4">
            <span className="grow border-t border-gray-300"></span>
            <h2 className="text-sm text-gray-400 font-medium">OR</h2>
            <span className="grow border-t border-gray-300"></span>
          </div>

          <a
            href="/api/auth/google"
            className="text-[#F4A896] text-center block"
          >
            Continue with Google
          </a>

          <p className="text-gray-500 text-center">
            Already have an account?{" "}
            <Link href="/auth/log-in" className="text-[#F4A896]">
              Log In
            </Link>
          </p>
        </form>
      </div>
    </section>
  )
}

export default SignUp


import { useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Heart, Sparkles, ArrowLeft } from 'lucide-react'
import { supabase } from '../lib/supabase'
import './AuthScreen.css'

type AuthMode = 'login' | 'signup' | 'reset' | 'update-password'

type AuthScreenProps = {
  passwordRecovery?: boolean
  onPasswordUpdated?: () => void
}

export default function AuthScreen({
  passwordRecovery = false,
  onPasswordUpdated,
}: AuthScreenProps) {
  const [mode, setMode] = useState<AuthMode>(
    passwordRecovery ? 'update-password' : 'login'
  )
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [passwordUpdated, setPasswordUpdated] = useState(false)

  const resetMessages = () => {
    setError('')
    setMessage('')
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    resetMessages()

    if (mode === 'update-password') {
      if (password.length < 8) {
        setError('Your new password must contain at least 8 characters.')
        return
      }

      if (password !== confirmPassword) {
        setError('Your passwords do not match. Please try again.')
        return
      }
    } else {
      if (!email.trim()) {
        setError('Please enter your email address.')
        return
      }

      if (mode !== 'reset' && password.length < 8) {
        setError('Your password must contain at least 8 characters.')
        return
      }

      if (mode === 'signup' && !name.trim()) {
        setError('Please enter your name.')
        return
      }
    }

    setLoading(true)

    try {
      if (mode === 'signup') {
        const { data, error: signupError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: {
              display_name: name.trim(),
            },
          },
        })

        if (signupError) throw signupError

        if (data.session) {
          setMessage('Your account has been created. Welcome to your universe!')
        } else {
          setMessage(
            'Your account is almost ready! Please check your email and click the verification link to continue.'
          )
        }
      } else if (mode === 'login') {
        const { error: loginError } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          })

        if (loginError) throw loginError

        setMessage('Welcome back!')
      } else if (mode === 'reset') {
        const { error: resetError } =
          await supabase.auth.resetPasswordForEmail(email.trim(), {
            redirectTo: window.location.origin,
          })

        if (resetError) throw resetError

        setMessage(
          'If an account exists for this email, a password reset link has been sent. Please check your inbox.'
        )
      } else if (mode === 'update-password') {
        const { error: updateError } = await supabase.auth.updateUser({
          password,
        })

        if (updateError) throw updateError

        setPasswordUpdated(true)
        setPassword('')
        setConfirmPassword('')
        setMessage(
          'Your password has been updated successfully. Your universe is ready!'
        )
      }
    } catch (err) {
      const authError = err as Error
      setError(authError.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const changeMode = (nextMode: AuthMode) => {
    resetMessages()
    setPassword('')
    setConfirmPassword('')
    setPasswordUpdated(false)
    setMode(nextMode)
  }

  const isUpdatingPassword = mode === 'update-password'

  return (
    <main className="auth-page">
      <div className="auth-orb auth-orb-one" />
      <div className="auth-orb auth-orb-two" />
      <div className="auth-stars" aria-hidden="true">✧　·　✦　·　✧</div>

      <motion.section
        className="auth-card"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="auth-brand-symbol">✧</div>

        <p className="auth-overline">YOUR OWN LITTLE UNIVERSE</p>

        <h1>AS WITHIN, SO WITHOUT</h1>
        <p className="auth-subtitle">becoming HER</p>

        <div className="auth-divider">
          <span />
          <Sparkles size={15} />
          <span />
        </div>

        {mode === 'reset' ? (
          <>
            <h2>Find your way back</h2>
            <p className="auth-description">
              Enter your email and we'll send you a password reset link.
            </p>
          </>
        ) : isUpdatingPassword ? (
          <>
            <h2>{passwordUpdated ? 'A fresh beginning.' : 'Create a new password.'}</h2>
            <p className="auth-description">
              {passwordUpdated
                ? 'Your account is secure again. You can continue to your universe.'
                : 'Choose a new password for your personal universe.'}
            </p>
          </>
        ) : (
          <>
            <h2>
              {mode === 'login' ? 'Welcome back, beautiful.' : 'Your journey begins here.'}
            </h2>
            <p className="auth-description">
              {mode === 'login'
                ? 'Your little universe has been waiting for you.'
                : 'Create your personal space and begin becoming.'}
            </p>
          </>
        )}

        {!(isUpdatingPassword && passwordUpdated) && (
          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === 'signup' && (
              <label>
                Your name
                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="What should we call you?"
                  autoComplete="name"
                  required
                />
              </label>
            )}

            {!isUpdatingPassword && (
              <label>
                Email address
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </label>
            )}

            {mode !== 'reset' && (
              <label>
                {isUpdatingPassword ? 'New password' : 'Password'}
                <div className="auth-password-wrap">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="At least 8 characters"
                    autoComplete={
                      mode === 'signup' || isUpdatingPassword
                        ? 'new-password'
                        : 'current-password'
                    }
                    minLength={8}
                    required
                  />
                  <button
                    type="button"
                    className="auth-eye-button"
                    onClick={() => setShowPassword(current => !current)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </label>
            )}

            {isUpdatingPassword && (
              <label>
                Confirm new password
                <div className="auth-password-wrap">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Enter your new password again"
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                  <button
                    type="button"
                    className="auth-eye-button"
                    onClick={() => setShowConfirmPassword(current => !current)}
                    aria-label={
                      showConfirmPassword ? 'Hide password' : 'Show password'
                    }
                  >
                    {showConfirmPassword
                      ? <EyeOff size={17} />
                      : <Eye size={17} />}
                  </button>
                </div>
              </label>
            )}

            {mode === 'login' && (
              <button
                type="button"
                className="auth-forgot"
                onClick={() => changeMode('reset')}
              >
                Forgot password?
              </button>
            )}

            {error && <p className="auth-error" role="alert">{error}</p>}
            {message && <p className="auth-success" role="status">{message}</p>}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Enter your universe'
                  : mode === 'signup'
                    ? 'Create my account'
                    : mode === 'reset'
                      ? 'Send reset link'
                      : 'Save new password'}
              <Sparkles size={16} />
            </button>
          </form>
        )}

        {isUpdatingPassword && passwordUpdated && (
          <button
            type="button"
            className="auth-submit"
            onClick={onPasswordUpdated}
          >
            Continue to my universe
            <Sparkles size={16} />
          </button>
        )}

        {mode === 'login' && (
          <p className="auth-switch">
            New to this little universe?{' '}
            <button type="button" onClick={() => changeMode('signup')}>
              Create an account
            </button>
          </p>
        )}

        {mode === 'signup' && (
          <p className="auth-switch">
            Already have an account?{' '}
            <button type="button" onClick={() => changeMode('login')}>
              Sign in
            </button>
          </p>
        )}

        {mode === 'reset' && (
          <button
            type="button"
            className="auth-back"
            onClick={() => changeMode('login')}
          >
            <ArrowLeft size={15} />
            Back to login
          </button>
        )}

        <div className="auth-footer">
          <Heart size={13} />
          <span>A little space to dream, align and become.</span>
        </div>
      </motion.section>

      <p className="auth-bottom-note">
        ✧ Everything begins within. ✧
      </p>
    </main>
  )
}

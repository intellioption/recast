import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Target, Lightbulb, AlertTriangle, CheckCircle2 } from 'lucide-react'

const Section = ({ icon: Icon, title, color, children }) => (
  <div className="card">
    <div className={`flex items-center gap-2 mb-3 font-semibold text-sm ${color}`}>
      <Icon className="w-4 h-4" />
      {title}
    </div>
    {children}
  </div>
)

const Tag = ({ text, variant = 'default' }) => {
  const styles = {
    default: 'bg-gray-100 text-gray-700',
    green: 'bg-green-50 text-green-700 border border-green-200',
    red: 'bg-red-50 text-red-700 border border-red-200',
    brand: 'bg-brand-50 text-brand-700 border border-brand-200',
  }
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium ${styles[variant]}`}>
      {text}
    </span>
  )
}

export default function AssessmentCard({ assessment }) {
  const {
    currentTitle,
    idealNextRoles,
    strengthSkills,
    atRiskAspects,
    marketTrend,
    recommendedActions,
    summary
  } = assessment

  return (
    <div className="space-y-4">
      {/* Summary */}
      {summary && (
        <div className="card border-l-4 border-l-brand-400 !rounded-l-none">
          <p className="text-gray-700 text-sm leading-relaxed italic">"{summary}"</p>
        </div>
      )}

      {/* Ideal next roles */}
      {idealNextRoles?.length > 0 && (
        <Section icon={Target} title="Ideal Next Roles" color="text-brand-600">
          <div className="flex flex-wrap gap-2">
            {idealNextRoles.map((role) => (
              <Tag key={role} text={role} variant="brand" />
            ))}
          </div>
        </Section>
      )}

      {/* Strengths */}
      {strengthSkills?.length > 0 && (
        <Section icon={CheckCircle2} title="Your Strengths" color="text-green-600">
          <div className="flex flex-wrap gap-2">
            {strengthSkills.map((s) => (
              <Tag key={s} text={s} variant="green" />
            ))}
          </div>
        </Section>
      )}

      {/* At-risk roles */}
      {atRiskAspects?.length > 0 && (
        <Section icon={AlertTriangle} title="Roles at Risk (AI / Market Shift)" color="text-red-500">
          <div className="flex flex-wrap gap-2">
            {atRiskAspects.map((r) => (
              <Tag key={r} text={r} variant="red" />
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-2">Based on BLS projections & current hiring trends</p>
        </Section>
      )}

      {/* Market trend */}
      {marketTrend && (
        <Section icon={TrendingUp} title="Market Trajectory" color="text-gray-700">
          <p className="text-sm text-gray-600 leading-relaxed">{marketTrend}</p>
        </Section>
      )}

      {/* Actions */}
      {recommendedActions?.length > 0 && (
        <Section icon={Lightbulb} title="Recommended Actions" color="text-amber-600">
          <ul className="space-y-2">
            {recommendedActions.map((action, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                <span className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full bg-amber-50 border border-amber-200 text-amber-600 text-xs flex items-center justify-center font-semibold">
                  {i + 1}
                </span>
                {action}
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  )
}

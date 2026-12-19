
const steps = [
  {
    number: '01',
    title: 'Create Your Account',
    description: 'Sign up and get access to your personal portfolio dashboard.'
  },
  {
    number: '02',
    title: 'Add Your Information',
    description: 'Enter your skills, projects, education, and professional details.'
  },
  {
    number: '03',
    title: 'Choose Your Design',
    description: 'Select a template and customize it according to your style.'
  },
  {
    number: '04',
    title: 'Publish & Share',
    description: 'Publish your portfolio and share your unique link with others.'
  }
];

function HowItWorks() {
  return (
    <section className="section how-it-works" id="how-it-works">
      <div className="section-heading">
        <span className="section-tag">GET STARTED</span>
        <h2>Four simple steps to your portfolio</h2>
        <p>No coding knowledge required. Just follow these steps.</p>
      </div>

      <div className="steps-grid">
        {steps.map((step) => (
          <div className="step-card" key={step.number}>
            <span className="step-number">{step.number}</span>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default HowItWorks;

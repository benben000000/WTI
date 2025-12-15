# PRD Workflow Directive

## Goal
Create comprehensive Product Requirements Documents (PRDs) for new features, products, or platforms.

## Inputs
- Product vision and objectives
- User research and feedback
- Competitive analysis
- Technical constraints
- Business requirements

## Tools & Commands to Use
- Web research tools for competitive analysis
- `execution/generate_user_personas.py` - Generate user persona templates
- `execution/create_prd_template.py` - Generate PRD structure
- Document generation tools
- Diagram creation tools

## Outputs
- Comprehensive PRD document
- Executive summary
- System architecture diagrams
- User personas
- Success metrics and KPIs
- Development roadmap

## Workflow Steps

### 1. Research Phase

**Gather Information:**
- Research existing products/services
- Analyze competitor offerings
- Review user feedback and pain points
- Identify market opportunities
- Document technical constraints

**Stakeholder Interviews:**
- Interview product stakeholders
- Gather business requirements
- Understand success criteria
- Identify risks and concerns

### 2. Planning Phase

**Define Product Vision:**
- Write clear vision statement
- Identify target users
- Define value proposition
- Set product goals

**Create User Personas:**
- Identify primary user types
- Document goals and pain points
- Define user needs
- Create persona profiles (5-7 personas)

**Define Success Metrics:**
- Identify KPIs
- Set measurable targets
- Define timeline for metrics
- Create success criteria

### 3. Requirements Definition

**Functional Requirements:**
- List all features and capabilities
- Organize by module/component
- Define user stories
- Specify acceptance criteria

**Technical Requirements:**
- Define system architecture
- Specify technology stack
- Document database schema
- Define API contracts
- Specify security requirements
- Define scalability requirements

**Integration Requirements:**
- Identify third-party services
- Define integration points
- Specify data exchange formats
- Document authentication methods

### 4. Architecture Design

**System Architecture:**
- Create high-level architecture diagram
- Define microservices/components
- Specify data flow
- Document infrastructure requirements

**Database Design:**
- Define entity relationships
- Create schema diagrams
- Specify data models
- Plan for scalability

**API Design:**
- Define API endpoints
- Specify request/response formats
- Document authentication
- Define error handling

### 5. Roadmap Planning

**Phase Definition:**
- Break down into development phases
- Define milestones
- Set realistic timelines
- Identify dependencies

**Resource Planning:**
- Estimate team size
- Define roles needed
- Calculate development effort
- Budget estimation

### 6. Risk Assessment

**Identify Risks:**
- Technical risks
- Business risks
- Resource risks
- Timeline risks

**Mitigation Strategies:**
- Define mitigation plans
- Create contingency plans
- Identify risk owners

### 7. Documentation

**Create PRD Document:**
- Executive summary
- Background and context
- Product goals and objectives
- User personas
- Feature requirements (detailed)
- Technical architecture
- Integration requirements
- Development roadmap
- Risk mitigation
- Success criteria
- Open questions

**Create Supporting Documents:**
- Executive summary (concise version)
- Architecture diagrams
- User flow diagrams
- Wireframes/mockups (if applicable)

### 8. Review and Iteration

**Stakeholder Review:**
- Share PRD with stakeholders
- Gather feedback
- Address concerns
- Iterate on requirements

**Technical Feasibility:**
- Review with engineering team
- Validate architecture
- Adjust based on constraints
- Finalize technical approach

**Approval:**
- Get stakeholder sign-off
- Finalize PRD version
- Distribute to team
- Kick off development

## Edge Cases & Considerations

### Scope Creep
- Clearly define MVP vs. future phases
- Use "Open Questions" section for undecided items
- Maintain feature prioritization

### Unclear Requirements
- Document assumptions explicitly
- Flag items needing clarification
- Schedule follow-up discussions

### Technical Constraints
- Validate architecture early
- Consult with engineering team
- Consider scalability from start

### Changing Requirements
- Version control PRD documents
- Track changes and rationale
- Communicate updates to team

## Success Criteria

- PRD is comprehensive and clear
- All stakeholders aligned
- Technical feasibility validated
- Realistic timeline defined
- Success metrics measurable
- Risks identified and mitigated

## Common Failure Modes

1. **Insufficient research**
   - Solution: Allocate adequate time for research phase
   - Interview multiple stakeholders

2. **Vague requirements**
   - Solution: Use specific, measurable criteria
   - Include acceptance criteria for features

3. **Unrealistic timelines**
   - Solution: Consult with engineering team
   - Build in buffer time

4. **Missing edge cases**
   - Solution: Think through failure scenarios
   - Document error handling

5. **Poor stakeholder alignment**
   - Solution: Regular check-ins during creation
   - Address concerns early

## Template Structure

```markdown
# Product Requirements Document

## Executive Summary
- Vision statement
- Key objectives
- Success metrics

## Background & Context
- Problem statement
- Market opportunity
- Current state

## Product Goals
- Primary goals
- Success metrics
- KPIs

## User Personas
- Persona 1: [Name and role]
- Persona 2: [Name and role]
- ...

## Feature Requirements
### Module 1: [Name]
- Feature 1.1
- Feature 1.2
...

## Technical Architecture
- System architecture
- Technology stack
- Database design
- API design

## Integration Requirements
- Third-party services
- APIs
- Data exchange

## Development Roadmap
- Phase 1: [Timeline]
- Phase 2: [Timeline]
...

## Risk Assessment
- Risk 1: [Mitigation]
- Risk 2: [Mitigation]
...

## Success Criteria
- Metric 1: [Target]
- Metric 2: [Target]
...

## Open Questions
- Question 1
- Question 2
...
```

## Notes

- Keep PRD concise but comprehensive
- Use diagrams for complex concepts
- Version control all documents
- Update PRD as requirements evolve
- Link to related documents
- Use consistent formatting
- Include table of contents for long PRDs

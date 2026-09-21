# ReLeaf AI --- Product Requirements Document (PRD)

**Version:** 1.0\
**Status:** MVP / Internship Prototype\
**Project:** 1M1B AI for Sustainability Virtual Internship\
**Primary SDG:** SDG 15 --- Life on Land\
**Secondary SDG:** SDG 13 --- Climate Action\
**Target MVP:** Level 1 + Level 2\
**Build Constraint:** 1-hour prototype

------------------------------------------------------------------------

## 1. Product Overview

### 1.1 Product Name

**ReLeaf AI**

### 1.2 Tagline

> **Measure the impact. Plan the restoration.**

### 1.3 One-line Description

ReLeaf AI is an AI-assisted environmental decision-support
application that estimates the potential ecological impact of removing a
specified number of trees and generates a restoration-oriented planting
plan using tree characteristics and location context.

### 1.4 Core Problem

Tree removal can affect stored carbon, future carbon sequestration,
canopy cover, biodiversity, soil/water-related ecosystem functions, and
local environmental conditions. However, non-specialist users often lack
an accessible way to understand the potential scale of these impacts or
translate them into a preliminary restoration scenario.

ReLeaf AI aims to make this information easier to understand through
a transparent calculation layer combined with an AI explanation and
recommendation layer.

### 1.5 Important Scope Boundary

ReLeaf AI is a **decision-support prototype**, not a formal
Environmental Impact Assessment (EIA), forestry assessment, regulatory
tool, or substitute for professional ecological analysis.

The system must never claim that a specific number of newly planted
trees completely and immediately compensates for the ecological
functions of mature trees.

All numerical results are to be presented as **estimated values based on
stated assumptions**.

------------------------------------------------------------------------

# 2. Internship Alignment

The project follows the 1M1B AI for Sustainability Virtual Internship
guidance.

The internship emphasizes:

-   Real-world sustainability problems
-   Clear problem definition
-   SDG alignment
-   Logical use of AI
-   Responsible AI
-   Practical impact
-   A conceptual or working prototype

The project specifically aligns with the guideline's emphasis on
decision-support systems and its suggested areas around environment,
climate, and restoration-related sustainability applications.

## 2.1 Required Project Questions

### What problem are we solving?

Estimating the potential environmental impact of tree removal and
translating the estimate into an understandable restoration scenario.

### Who is affected?

Potential users and stakeholders include:

-   Environmental planners
-   Sustainability teams
-   NGOs
-   Local communities
-   Campus sustainability teams
-   Infrastructure/project planning teams

The prototype is intended for awareness and decision support, not
regulatory decision-making.

### Why is AI needed?

AI provides:

-   Natural-language interpretation of calculated impacts
-   Context-aware explanations
-   Restoration recommendations
-   Scenario interpretation
-   Conversational interaction

### How does the solution create impact?

The system aims to help users:

-   Understand potential consequences of tree removal
-   Compare removal scenarios
-   Think in terms of restoration rather than only removal
-   Understand assumptions and uncertainty
-   Make more informed sustainability-planning decisions

------------------------------------------------------------------------

# 3. SDG Alignment

## 3.1 Primary SDG

### SDG 15 --- Life on Land

The project focuses on trees, terrestrial ecosystems, restoration, and
ecological impact.

## 3.2 Secondary SDG

### SDG 13 --- Climate Action

The project includes estimated carbon stock and carbon-sequestration
implications as part of its environmental impact analysis.

## 3.3 Problem Statement

> **How might we use AI to estimate the ecological impact of tree
> removal and generate restoration scenarios so that environmental
> planning can become more sustainable?**

------------------------------------------------------------------------

# 4. Product Goals

## 4.1 Primary Goals

1.  Allow users to enter basic tree-removal information.
2.  Estimate selected environmental impact indicators.
3.  Explain the estimated impact in understandable language.
4.  Generate a preliminary restoration requirement.
5.  Adjust recommendations based on location context at a basic level.
6.  Clearly communicate assumptions and uncertainty.
7.  Demonstrate responsible AI usage.
8.  Provide a polished working prototype suitable for the internship
    submission.

## 4.2 Secondary Goals

-   Allow comparison of different tree-removal scenarios.
-   Make environmental calculations understandable to non-specialists.
-   Create a foundation for future GIS and location-data integration.

------------------------------------------------------------------------

# 5. Non-Goals

The one-hour MVP will NOT attempt to provide:

-   A legally valid Environmental Impact Assessment
-   Official government approval or compliance decisions
-   Exact ecological damage measurement
-   Exact biodiversity loss measurement
-   Exact water-cycle or soil-impact measurement
-   Satellite-image analysis
-   GIS-based spatial modelling
-   Real-time government/forest-department data
-   Species-level ecological modelling
-   Long-term ecological forecasting
-   Automated regulatory recommendations
-   A scientifically validated carbon-credit calculation
-   Guaranteed restoration equivalence

These can be future extensions.

------------------------------------------------------------------------

# 6. Target Users

## Primary Users

### 6.1 Sustainability Planners

People who need a quick preliminary understanding of tree-removal
implications.

### 6.2 NGOs and Environmental Organizations

Users who may need an accessible educational or planning tool.

### 6.3 Campus Sustainability Teams

Students and administrators exploring tree removal, plantation, and
restoration scenarios.

### 6.4 Community Users

People who want to understand the environmental significance of tree
removal.

## Secondary Users

-   Infrastructure/project planning teams
-   Environmental awareness programs
-   Students and educators

------------------------------------------------------------------------

# 7. User Stories

## 7.1 Impact Analysis

> As a user, I want to enter the number and characteristics of trees
> proposed for removal so that I can understand the estimated
> environmental impact.

## 7.2 Location Context

> As a user, I want to provide a state/district or location so that the
> system can include location context in its explanation and
> recommendations.

## 7.3 Restoration Planning

> As a user, I want to know an estimated restoration planting
> requirement so that I can understand the scale of a potential
> restoration effort.

## 7.4 Explanation

> As a user, I want the system to explain the calculated impact in
> simple language so that I can understand what the numbers mean.

## 7.5 Transparency

> As a user, I want to see assumptions and limitations so that I do not
> mistake estimates for exact ecological measurements.

## 7.6 Scenario Comparison

> As a user, I want to change the number or characteristics of trees and
> see how the estimated impact changes.

------------------------------------------------------------------------

# 8. MVP Scope

The MVP contains two levels.

## Level 1 --- Tree Removal Impact Estimator

### Inputs

-   State
-   District/location
-   Number of trees
-   Average tree age
-   Average trunk diameter
-   Tree type/category

### Outputs

-   Estimated biomass/carbon-related impact
-   Estimated CO₂-equivalent impact
-   Estimated annual carbon-sequestration loss
-   Estimated canopy impact
-   Plain-language impact explanation
-   Assumptions and limitations

------------------------------------------------------------------------

## Level 2 --- Restoration Planner

Level 2 takes the Level 1 results and generates a preliminary
restoration scenario.

### Outputs

-   Initial restoration planting target
-   Survival-adjusted planting requirement
-   Suggested restoration horizon
-   Location-aware considerations
-   Restoration recommendations
-   AI-generated explanation

### Example

If the system uses:

-   Trees removed = 500
-   Restoration target = 500 trees
-   Assumed survival rate = 80%

Then the initial planting requirement could be:

`500 / 0.80 = 625 trees`

This is only an example of the calculation logic. Actual coefficients
and assumptions must be documented and validated before being presented
as scientifically authoritative.

The system must explicitly state that the planting number does **not**
mean 625 young trees are immediately ecologically equivalent to 500
mature trees.

------------------------------------------------------------------------

# 9. Product Workflow

``` text
User
  |
  v
Enter Location + Tree Information
  |
  v
Validate Inputs
  |
  v
Impact Calculation Engine
  |
  +----> Carbon/CO2e Estimate
  |
  +----> Sequestration Estimate
  |
  +----> Canopy Estimate
  |
  v
Impact Report
  |
  v
Restoration Calculation Engine
  |
  +----> Restoration Target
  |
  +----> Survival Adjustment
  |
  v
AI Decision-Support Layer
  |
  +----> Impact Explanation
  |
  +----> Restoration Recommendations
  |
  +----> Location Context
  |
  +----> Assumptions & Limitations
  |
  v
Final Sustainability Report
```

------------------------------------------------------------------------

# 10. Functional Requirements

## FR-01 --- Input Form

The system shall provide fields for:

-   State
-   District/location
-   Number of trees
-   Average tree age
-   Average diameter
-   Tree type/category

### Validation

-   Tree count must be a positive number.
-   Age must be non-negative.
-   Diameter must be positive.
-   Required location fields must not be empty.
-   Numeric inputs must have reasonable bounds.

------------------------------------------------------------------------

## FR-02 --- Impact Calculation

The system shall calculate estimated environmental indicators using a
transparent calculation layer.

Potential indicators:

1.  Estimated biomass
2.  Estimated carbon stock
3.  Estimated CO₂ equivalent
4.  Estimated annual sequestration loss
5.  Estimated canopy impact

### Principle

Numerical calculations should be deterministic and traceable.

The LLM must NOT be the source of truth for numerical calculations.

------------------------------------------------------------------------

# 11. Calculation Model

The MVP should use a simplified, transparent estimation model.

## 11.1 Biomass

A simplified allometric relationship may be used based on tree
dimensions.

The selected equation and coefficients must be documented with their
source before final submission.

Generic structure:

``` text
Estimated Biomass = f(DBH, Tree Type)
```

Where:

-   `DBH` = diameter at breast height
-   `Tree Type` = broad tree category/species group where available

## 11.2 Carbon

A carbon fraction can be applied to estimated biomass:

``` text
Estimated Carbon = Estimated Biomass × Carbon Fraction
```

The carbon fraction must be explicitly documented.

## 11.3 CO₂ Equivalent

Where appropriate:

``` text
CO₂e = Carbon × 44 / 12
```

This represents conversion from carbon mass to carbon-dioxide-equivalent
mass under the selected accounting assumption.

## 11.4 Annual Sequestration Loss

The MVP may use a documented simplified sequestration factor:

``` text
Estimated Annual Sequestration Loss
= Estimated Carbon Stock × Sequestration Factor
```

The factor must be documented as an assumption and must not be presented
as universally applicable.

## 11.5 Canopy Estimate

Canopy impact should be estimated only if the chosen input/model
provides enough information.

If the prototype lacks sufficient data, the UI must say:

> "Canopy impact is an approximate model estimate and may vary
> significantly with species, crown shape, age, and site conditions."

------------------------------------------------------------------------

# 12. Restoration Model

## 12.1 Basic Restoration Target

The MVP will distinguish between:

-   Number of trees removed
-   Restoration planting target
-   Ecological equivalence

These are not treated as the same thing.

## 12.2 Survival Adjustment

A simplified initial planting requirement may be:

``` text
Required Planting
= Restoration Target / Expected Survival Rate
```

Example:

``` text
Restoration Target = 500
Expected Survival Rate = 80%

Required Planting
= 500 / 0.80
= 625
```

This is a planning estimate, not proof of ecological equivalence.

## 12.3 Restoration Horizon

The system should present a restoration horizon as a planning
assumption, not as a guaranteed recovery period.

Example:

> "A multi-year restoration and monitoring period may be required;
> actual recovery depends on species, site conditions, survival, growth,
> and ecosystem characteristics."

------------------------------------------------------------------------

# 13. Location-Aware Layer

## MVP Scope

Location is initially used for contextual recommendations.

Example inputs:

``` text
State: Uttarakhand
District: Dehradun
Area Type: Urban
```

The AI may use this context to discuss:

-   Local ecological conditions
-   Urban/rural context
-   Importance of locally appropriate vegetation
-   Water availability considerations
-   Species suitability as a future data requirement
-   Restoration-site suitability

## Important limitation

The MVP should NOT claim scientifically validated location-specific
species recommendations without authoritative local ecological data.

------------------------------------------------------------------------

# 14. AI Layer

## 14.1 AI Responsibilities

AI is responsible for:

### Interpretation

Explain what the numerical outputs mean.

### Decision Support

Turn calculations into a preliminary restoration-oriented plan.

### Contextualization

Use the supplied location context in explanations.

### Natural Language

Allow users to understand results through conversational explanations.

### Uncertainty Communication

Explain limitations and avoid overclaiming.

------------------------------------------------------------------------

# 15. AI Prompt Specification

The AI system prompt should follow this structure:

``` text
You are ReLeaf AI, an environmental
decision-support assistant.

You receive:
- Location
- Number of trees removed
- Average tree age
- Average diameter
- Tree type
- Calculated impact metrics
- Restoration estimates

Your responsibilities:

1. Explain the estimated environmental impact.
2. Explain the meaning of each metric.
3. Generate a preliminary restoration-oriented plan.
4. Consider the provided location context.
5. Explain assumptions and uncertainty.
6. Recommend consideration of locally appropriate/native
   vegetation where supported by local ecological guidance.
7. Never claim that planting a specific number of young trees
   immediately replaces the ecological functions of mature trees.
8. Never present estimates as an official Environmental Impact
   Assessment.
9. Do not invent scientific values or unsupported local facts.
10. Clearly state when information is insufficient.

Return:
- impact_summary
- restoration_summary
- recommendations
- assumptions
- limitations
```

------------------------------------------------------------------------

# 16. AI Output Schema

The preferred structured output:

``` json
{
  "impact_summary": {
    "headline": "",
    "explanation": "",
    "key_impacts": []
  },
  "restoration_summary": {
    "target": 0,
    "survival_assumption": 0,
    "initial_planting_requirement": 0,
    "horizon": ""
  },
  "recommendations": [],
  "assumptions": [],
  "limitations": []
}
```

The numerical values used for impact calculations should come from the
deterministic calculation layer rather than being invented by the LLM.

------------------------------------------------------------------------

# 17. User Interface Requirements

## 17.1 Visual Direction

The application should feel:

-   Environmental
-   Scientific
-   Modern
-   Professional
-   Minimal
-   Trustworthy

Avoid making it look like a generic AI chatbot.

## 17.2 Suggested Palette

-   Forest green
-   Deep charcoal
-   Warm off-white
-   Natural light green accents
-   Subtle earth tones

## 17.3 Main Screens

### Screen 1 --- Landing/Input

``` text
ReLeaf AI

Measure the impact.
Plan the restoration.

[Location]

[Tree Information]

[Analyze Impact]
```

### Screen 2 --- Impact Dashboard

Cards:

-   Trees Removed
-   Estimated Carbon Impact
-   Estimated CO₂e
-   Annual Sequestration Loss
-   Estimated Canopy Impact

### Screen 3 --- Restoration Plan

Show:

-   Restoration target
-   Survival assumption
-   Initial planting requirement
-   Planning horizon
-   Location considerations

### Screen 4 --- AI Explanation

Show:

-   What the results mean
-   Why the impact matters
-   Recommended actions
-   Limitations

### Screen 5 --- Responsible AI

Show:

-   Transparency
-   Uncertainty
-   Ethics
-   Privacy
-   Human oversight

------------------------------------------------------------------------

# 17. Responsible AI Requirements

Responsible AI is mandatory for the project.

## 21.1 Fairness

Avoid assumptions that a single tree model applies equally to all
species, regions, or ecosystems.

## 21.2 Transparency

Show:

-   Inputs
-   Assumptions
-   Calculation method
-   Model limitations

## 21.3 Ethics

The system should not make unsupported claims about environmental
compliance or automatically approve/reject development projects.

## 21.4 Privacy

The MVP should not require personal or sensitive information.

## 21.5 Human Oversight

Real-world decisions should be reviewed by relevant environmental
experts and authorities.

## 21.6 Uncertainty

Use language such as:

-   Estimated
-   Approximate
-   Model-based
-   Based on assumptions

Avoid:

-   Exact
-   Guaranteed
-   Completely compensated
-   Zero environmental impact

------------------------------------------------------------------------

# 18. Error and Edge Cases

## Invalid tree count

Display:

> "Please enter a positive number of trees."

## Missing tree characteristics

Display:

> "Additional tree information is required for a more meaningful
> estimate."

## Extreme values

Flag unusually high/low inputs and ask the user to verify them.

## Unsupported location

Allow the user to continue with a general estimate while clearly
stating:

> "Location-specific recommendations are unavailable for this input."

## Insufficient data

The AI should explicitly communicate uncertainty rather than fabricate
missing information.

------------------------------------------------------------------------

# 19. Test Scenarios

## Scenario 1 --- Small Removal

``` text
Location: Dehradun
Trees: 100
Age: 10 years
Diameter: 20 cm
```

Expected:

-   Lower estimated impact than larger/more mature scenarios.

## Scenario 2 --- Medium Removal

``` text
Location: Dehradun
Trees: 500
Age: 25 years
Diameter: 35 cm
```

Expected:

-   Higher impact than Scenario 1.
-   Restoration requirement should increase accordingly.

## Scenario 3 --- Large/Mature Removal

``` text
Location: Dehradun
Trees: 1000
Age: 50 years
Diameter: 50 cm
```

Expected:

-   Substantially higher estimated impact.
-   Restoration requirement should increase accordingly.

## Scenario 4 --- Invalid Input

``` text
Trees: -50
```

Expected:

-   Validation error.

## Scenario 5 --- Missing Data

``` text
Tree age: empty
Diameter: empty
```

Expected:

-   Ask user for required information or clearly switch to a
    lower-confidence estimate.

------------------------------------------------------------------------

# 20. Success Criteria

The MVP is successful if:

### Functionality

-   User can enter tree-removal parameters.
-   System produces an impact report.
-   System produces a restoration scenario.
-   AI generates an understandable explanation.

### Transparency

-   Major assumptions are visible.
-   Numerical outputs are distinguishable from AI-generated
    explanations.
-   Limitations are visible.

### Sustainability

-   Project has clear SDG alignment.
-   Environmental impact is the central use case.
-   Restoration is included rather than focusing only on damage.

### Presentation

-   UI is visually polished.
-   At least 3 test scenarios can be demonstrated.
-   Screenshots can be included in the internship submission.

------------------------------------------------------------------------

# 21. Internship Deliverables

The internship guideline requires a PPT/PDF covering:

1.  Project title
2.  Name and college
3.  SDG alignment
4.  Problem statement
5.  AI solution overview
6.  Target users
7.  Responsible AI considerations
8.  Expected impact
9.  Prototype/demo evidence
10. Impact statement

ReLeaf AI should provide evidence through:

-   Application screenshots
-   Workflow diagram
-   AI prompt
-   Sample inputs/outputs
-   Calculation methodology
-   Responsible AI section

------------------------------------------------------------------------

# 22. Suggested PPT Structure

## Slide 1 --- Title

**ReLeaf AI**

AI-Assisted Tree Removal Impact & Restoration Planner

## Slide 2 --- Problem

Tree removal can affect carbon storage, canopy, future sequestration and
ecological functions.

## Slide 3 --- SDG Alignment

Primary: SDG 15\
Secondary: SDG 13

## Slide 4 --- Proposed Solution

Tree removal information → impact estimation → restoration planning.

## Slide 5 --- AI + Calculation Architecture

Show the calculation engine and AI decision-support layer separately.

## Slide 6 --- Prototype

Show application screenshots.

## Slide 7 --- Restoration Planning

Explain survival adjustment and restoration horizon.

## Slide 8 --- Responsible AI

Fairness, transparency, ethics, privacy, uncertainty, human oversight.

## Slide 9 --- Expected Impact

Explain how the system can support better-informed environmental
planning.

## Slide 10 --- Future Scope

GIS, satellite data, authoritative local datasets, species-level models,
monitoring.

------------------------------------------------------------------------

# 27. Future Scope --- Level 3+

The project can evolve into a much more sophisticated platform.

## Level 3 --- Location Intelligence

-   State/district ecological datasets
-   Local climate information
-   Land-use information
-   GIS integration

## Level 4 --- Satellite/GIS Analysis

-   Satellite imagery
-   Tree-cover estimation
-   Canopy change detection
-   Restoration-site identification

## Level 5 --- Species Intelligence

-   Local/native species database
-   Species suitability
-   Water requirements
-   Growth characteristics
-   Biodiversity considerations

## Level 6 --- Monitoring

-   Plantation survival monitoring
-   Periodic satellite/image analysis
-   Restoration progress dashboard

## Level 7 --- Institutional Platform

-   Project reports
-   Scenario comparison
-   Stakeholder dashboards
-   Expert review
-   Audit trail

------------------------------------------------------------------------

# 24. Risks

  -----------------------------------------------------------------------
  Risk                                Mitigation
  ----------------------------------- -----------------------------------
  Overestimating ecological impact    Clearly label estimates and
                                      assumptions

  Treating all trees equally          Include age, diameter, type and
                                      location

  AI hallucination                    Separate calculations from AI
                                      generation

  False precision                     Use estimates/ranges where
                                      justified

  Poor local recommendations          Require authoritative local data
                                      for future versions

  Misuse as regulatory advice         Clearly state decision-support
                                      limitation

  Ecological oversimplification       Include limitations and
                                      expert-review requirement
  -----------------------------------------------------------------------

------------------------------------------------------------------------

# 25. Core Product Principle

> **The calculator produces the numbers.\
> The AI explains the numbers.\
> The user makes the decision.**

This separation is central to the product's transparency and
responsible-AI design.

------------------------------------------------------------------------

# 26. Final Product Definition

ReLeaf AI is a small, transparent, AI-assisted sustainability
decision-support prototype that helps users understand the estimated
environmental implications of tree removal and explore a preliminary
restoration scenario.

The MVP intentionally prioritizes:

-   Problem clarity
-   Transparent calculations
-   AI-assisted interpretation
-   Restoration planning
-   Location context
-   Responsible AI
-   Practical impact

It does not attempt to replace professional ecological assessment.

------------------------------------------------------------------------

# 27. 60-Minute Implementation Plan

## 0--5 min

Finalize:

-   Project name
-   SDG
-   Problem statement
-   Scope

## 5--10 min

Create:

-   Architecture
-   Data flow
-   Input/output definitions

## 10--20 min

Implement:

-   Calculation engine
-   Assumptions
-   Restoration formula

## 20--35 min

Implement:

-   Input UI
-   Impact dashboard
-   Restoration dashboard

## 35--45 min

Implement:

-   AI API
-   Prompt
-   Structured response

## 45--50 min

Implement:

-   Responsible AI section
-   Assumptions
-   Limitations

## 50--55 min

Test:

-   Small scenario
-   Medium scenario
-   Large scenario
-   Invalid input

## 55--60 min

Capture:

-   Screenshots
-   Workflow
-   Sample outputs

Then prepare the PPT/submission.

------------------------------------------------------------------------

# 28. Final MVP Flow

``` text
                 🌳 RELEAF AI
                         |
                         v
              Enter Tree Information
                         |
          +--------------+--------------+
          |              |              |
          v              v              v
       Location       Tree Count     Tree Data
                                      |
                               Age / Diameter
                               / Tree Type
          |              |              |
          +--------------+--------------+
                         |
                         v
              ┌──────────────────┐
              │ Impact Calculator│
              └────────┬─────────┘
                       |
          +------------+------------+
          |            |            |
          v            v            v
       Carbon       Canopy      Sequestration
       Impact       Impact          Loss
          |            |            |
          +------------+------------+
                       |
                       v
               Impact Explanation
                       |
                       v
              Restoration Planner
                       |
          +------------+------------+
          |            |            |
          v            v            v
       Planting     Survival     Restoration
        Target       Rate         Horizon
          |            |            |
          +------------+------------+
                       |
                       v
                  🤖 AI Layer
                       |
                       v
             Location-aware Plan
                       |
                       v
              🌱 FINAL REPORT
```

------------------------------------------------------------------------

## 29. Definition of Done

The ReLeaf AI MVP is considered complete when:

-   [ ] Input form works
-   [ ] Tree-removal data is validated
-   [ ] Impact calculations work
-   [ ] Assumptions are visible
-   [ ] Restoration calculation works
-   [ ] AI explanation works
-   [ ] Location is captured
-   [ ] Responsible AI section exists
-   [ ] Three test scenarios work
-   [ ] Screenshots are captured
-   [ ] PPT/PDF content is prepared
-   [ ] Submission form answers are prepared

# Passage-based General Chemistry sets (original experiments)
SUBJ="GC"
PAS={
"A":"""A student titrates 25.0 mL of a 0.100 M solution of a diprotic acid H₂A with 0.100 M NaOH at 25 °C and records the pH after each addition.

Table 1
Volume NaOH added (mL) | pH
0 | 2.0
12.5 | 3.0
25.0 | 5.0
37.5 | 7.0
50.0 | 9.5
60.0 | 12.3

The pH changed most steeply near 25.0 mL and 50.0 mL of added NaOH.""",
"B":"""The reaction 2 A + B → products was studied at constant temperature. The initial rate was measured for several initial concentrations.

Table 1
Experiment | [A] (M) | [B] (M) | Initial rate (M/s)
1 | 0.10 | 0.10 | 2.0 × 10⁻³
2 | 0.20 | 0.10 | 8.0 × 10⁻³
3 | 0.10 | 0.20 | 4.0 × 10⁻³

A proposed mechanism has a fast, reversible first step in which two molecules of A form a dimer A₂, followed by a slow step in which A₂ reacts with B.""",
"C":"""A galvanic cell is built from a zinc electrode in Zn²⁺(aq) and a copper electrode in Cu²⁺(aq), connected by a salt bridge and a voltmeter. Standard reduction potentials: Zn²⁺ + 2e⁻ → Zn, E° = −0.76 V; Cu²⁺ + 2e⁻ → Cu, E° = +0.34 V. The temperature is 25 °C, and the Nernst equation can be written E = E° − (0.0592/n) log Q.

Table 1
Trial | [Zn²⁺] (M) | [Cu²⁺] (M) | Measured cell potential (V)
1 | 1.00 | 1.00 | 1.10
2 | 1.00 | 0.010 | 1.04
3 | 0.0010 | 1.00 | 1.19""",
}
Q=[
("Titration","5A",2,"What is the first acid dissociation constant, Ka1, of H₂A?",["1.0 × 10⁻³","1.0 × 10⁻⁵","1.0 × 10⁻⁷","1.0 × 10⁻²"],"At half of the first equivalence point (12.5 mL), [H₂A] = [HA⁻], so pH = pKa1 = 3.0 and Ka1 = 10⁻³.",["pKa1 = 3.0.","10⁻⁵ is 10^(−pH at the first equivalence point).","10⁻⁷ corresponds to pKa2.","10⁻² would give pH 2.0 at the half-equivalence point."],"A"),
("Titration","5A",2,"What is the predominant form of the acid at 25.0 mL of added NaOH?",["HA⁻","H₂A","A²⁻","An equal mix of H₂A and A²⁻"],"25.0 mL supplies exactly one equivalent of NaOH, converting H₂A completely to HA⁻.",["First equivalence point.","H₂A is gone after one equivalent of base.","A²⁻ requires a second equivalent.","This is not the composition at this point."],"A"),
("Titration","5A",2,"Which indicator would be best for the second equivalence point at 50.0 mL?",["Phenolphthalein (transition 8.2–10.0)","Methyl orange (transition 3.1–4.4)","Methyl red (4.4–6.2)","Bromothymol blue (6.0–7.6)"],"The pH at the second equivalence point is 9.5, within the transition range of phenolphthalein.",["Its range includes 9.5.","Methyl orange changes far below the equivalence-point pH.","Methyl red changes below the equivalence-point pH.","Bromothymol blue changes near pH 7."],"A"),
("Titration","5A",3,"At pH 8.0, what is the approximate ratio [HA⁻]/[A²⁻]?",["0.1","10","1","100"],"pH = pKa2 + log([A²⁻]/[HA⁻]). With pKa2 = 7.0, 8.0 = 7.0 + log([A²⁻]/[HA⁻]), so [A²⁻]/[HA⁻] = 10 and [HA⁻]/[A²⁻] = 0.1.",["The base form is ten-fold more abundant.","10 is the inverse ratio.","A 1:1 ratio would occur at pH 7.0.","100 would require two pH units above pKa."],"A"),
("Titration","5A",2,"At which volume of NaOH would the solution be the most effective buffer near pH 7?",["37.5 mL","25.0 mL","12.5 mL","60.0 mL"],"Buffers work best within one pH unit of a pKa and when the acid and conjugate base are about equal. At 37.5 mL, [HA⁻] = [A²⁻] and pH = pKa2 = 7.",["Half of the second equivalence point.","25.0 mL is an equivalence point, with the steepest pH change.","12.5 mL is a buffer near pH 3.","60.0 mL has excess strong base."],"A"),
("Kinetics","5E",2,"What is the rate law for this reaction?",["rate = k[A]²[B]","rate = k[A][B]","rate = k[A]²[B]²","rate = k[A][B]²"],"Doubling [A] quadruples the rate (second order in A). Doubling [B] doubles the rate (first order in B).",["Second order in A, first order in B.","Doubling [A] would only double the rate in that case.","Doubling [B] would quadruple the rate in that case.","This reverses the orders."],"B"),
("Kinetics","5E",2,"What is the value and unit of the rate constant k?",["2.0 M⁻²·s⁻¹","2.0 s⁻¹","0.20 M⁻¹·s⁻¹","20 M⁻²·s⁻¹"],"k = rate/([A]²[B]) = 2.0 × 10⁻³/(0.010 × 0.10) = 2.0 M⁻²·s⁻¹. A third-order reaction has units of M⁻²·s⁻¹.",["Substitution gives 2.0.","This would be the unit for first order.","0.20 M⁻¹·s⁻¹ would be second order.","This is a factor of 10 too large."],"B"),
("Kinetics","5E",2,"What is the initial rate when [A] = 0.30 M and [B] = 0.30 M?",["0.054 M/s","0.018 M/s","0.18 M/s","0.0054 M/s"],"Rate = k[A]²[B] = 2.0 × (0.30)² × 0.30 = 2.0 × 0.027 = 0.054 M/s.",["Insert the concentrations.","Using [A] instead of [A]² gives 0.018 M/s.","A factor of ten too large.","A factor of ten too small."],"B"),
("Kinetics","5E",3,"The proposed mechanism has a fast equilibrium 2 A ⇌ A₂ followed by a slow step A₂ + B → products. Why is it consistent with the observed rate law?",["The slow step rate = k₂[A₂][B], and [A₂] is proportional to [A]²","The first step is rate limiting","B is a catalyst","A is not involved in the mechanism"],"A fast pre-equilibrium gives [A₂] = K[A]². Substituting into the slow-step rate gives rate = k₂K[A]²[B], matching the experiment.",["The slow step involves A₂ and B.","If the first step were slow, B would not appear in the rate law.","B is consumed in the slow step.","A forms the dimer in the first step."],"B"),
("Kinetics","5E",2,"If the temperature is raised, k increases mainly because:",["A larger fraction of collisions have energy above the activation energy","The activation energy decreases","The concentration of reactants increases","The reaction order changes"],"At higher temperature, the Boltzmann distribution has more molecules with energy at least Ea, so the rate constant increases (Arrhenius).",["More collisions exceed Ea.","Temperature does not change Ea of the same mechanism.","Concentrations are specified separately.","The orders are properties of the mechanism."],"B"),
("Electrochemistry","4C",1,"Which electrode is the anode in the cell, and in which direction do electrons flow in the external wire?",["Zinc; from zinc to copper","Copper; from copper to zinc","Zinc; from copper to zinc","Copper; from zinc to copper"],"The half-reaction with the more negative E° is oxidation (Zn → Zn²⁺ + 2e⁻) at the anode. Electrons flow from the anode to the cathode.",["Zn is oxidized and sends electrons to Cu.","Copper is reduced at the cathode.","Electrons flow away from the anode.","Copper is the cathode, not the anode."],"C"),
("Electrochemistry","4C",2,"Why is the cell potential in Trial 2 (1.04 V) lower than in Trial 1 (1.10 V)?",["Q is greater than 1, which lowers E","Q is less than 1, which lowers E","E° changes with concentration","The salt bridge is depleted"],"In Trial 2, Q = [Zn²⁺]/[Cu²⁺] = 100. A larger Q shifts the reaction away from products and lowers E: 1.10 − 0.0296 × 2 = 1.04 V.",["Q = 100 > 1.","Q < 1 would raise E, as in Trial 3.","E° depends only on temperature.","The salt bridge does not change the potential in this way."],"C"),
("Electrochemistry","4C",2,"In Trial 3 the measured potential is 1.19 V. This is higher than E° because:",["Q is less than 1, favoring the forward reaction","Q is greater than 1","Copper is a better reductant","Zinc is more concentrated"],"With [Zn²⁺] = 0.0010 M, Q = 0.0010, and E = 1.10 − 0.0296 log(0.0010) = 1.10 + 0.089 = 1.19 V.",["Low Q increases the driving force.","High Q lowers E.","Copper is reduced in the cell, not a reductant.","Zinc ion is less concentrated, not more."],"C"),
("Electrochemistry","4C",3,"When 0.10 mol of electrons has passed through the external circuit, what is the approximate change in the mass of the zinc electrode? (Zn = 65.4 g/mol)",["Decrease of 3.3 g","Increase of 3.3 g","Decrease of 6.5 g","Increase of 6.5 g"],"Zn → Zn²⁺ + 2e⁻, so 0.10 mol e⁻ corresponds to 0.050 mol Zn dissolved: 0.050 × 65.4 = 3.27 g lost.",["Zn dissolves at the anode.","Mass of the anode decreases, not increases.","6.5 g would correspond to 1 e⁻ per Zn.","Zn is consumed, so it cannot gain mass."],"C"),
("Electrochemistry","4C",3,"What would happen to the cell potential as the cell operates for a long time with no replenishment of reagents?",["It decreases toward zero as Q approaches K","It increases without limit","It stays at 1.10 V","It becomes negative and then returns to 1.10 V"],"As the reaction proceeds, [Zn²⁺] rises and [Cu²⁺] falls, so Q increases toward K. At equilibrium E = 0 and the cell is 'dead'.",["At equilibrium ΔG = 0 and E = 0.","The potential falls as the cell discharges.","E equals E° only when Q = 1.","A spontaneous cell does not reverse on its own."],"C"),
]

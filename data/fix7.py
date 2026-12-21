# Round 7: content corrections found by reading every non-CARS question. Exact duplicates are replaced by new questions under new ids.
import json,re
P='/home/user/mcat-qbank/index.html';s=open(P,encoding='utf8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]);s=s.replace(a,b)
rep("In the collision of the previous problem (2.0 kg at 6.0 m/s sticking to 4.0 kg at rest), how much kinetic energy is lost?","A 2.0 kg cart moving at 6.0 m/s sticks to a stationary 4.0 kg cart. How much kinetic energy is lost in the collision?")
rep("The ratio needs 2 mol H₂ per mol O₂, so O₂ is limiting and exactly all reactants are consumed.","The reaction needs 2 mol H₂ per mol O₂, which is exactly what is present, so both are used up completely.")
rep("0.25 would come from using 0.20 for [B].","0.25 does not come from the equilibrium concentrations.")
rep("0.050 divides by the wrong value.","0.050 uses 0.20 M for [B], forgetting that each A gives two B.")
rep("2.0 Ω is V/P².","2.0 is V/P, which is not a resistance.")
rep("67% mistakenly uses Th/Tc.","67% divides the temperature difference by Tc instead of Th.")
s=s.replace("60.0 | 12.3","60.0 | 12.1")
rep('Choice A states only the concession, C is never claimed, and D overstates “omits” into deliberate concealment.','Calling railway time plainly beneficial states only the concession, the accuracy of local time is never claimed, and “deliberately hidden” overstates “omits.”')
drop=['r5x08','r6genchem232','r6genchem237','r6genchem407']
for d in drop:
    s,n=re.subn(r'^\{(?:"id": "|id:\'|id:")'+d+r'["\'].*\n','',s,flags=re.M);assert n==1,(d,n)
new=[
("r7gen01","CP","GC","Thermodynamics","5E",2,"A reaction has ΔH = +30 kJ/mol and ΔS = +100 J/(mol·K). Above what temperature does it become spontaneous?",["30 K","300 K","3,000 K","It is never spontaneous"],1,"ΔG = 0 at T = ΔH/ΔS = 30,000 J/mol ÷ 100 J/(mol·K) = 300 K. Above this, −TΔS outweighs ΔH and ΔG is negative.",["This is ten times too small.","30,000 ÷ 100 = 300 K once kJ are converted to J.","This is ten times too large.","With ΔS positive, a high enough temperature always makes ΔG negative."]),
("r7gen02","CP","GC","Atomic structure","4E",2,"What is the ground-state electron configuration of a neutral chromium atom (Z = 24)?",["[Ar] 4s² 3d⁴","[Ar] 3d⁶","[Ar] 4s¹ 3d⁵","[Ar] 4s² 3d⁵"],2,"Chromium promotes one 4s electron so that both the 4s and 3d subshells are half filled, which lowers its energy.",["This follows the simple filling order, but chromium is an exception.","Neutral chromium keeps an electron in 4s.","Both subshells are half filled, and the total is 24 electrons.","This has 25 electrons and is manganese."]),
("r7gen03","CP","GC","Intermolecular forces","5B",2,"Which liquid has the lowest vapor pressure at 25 °C?",["Diethyl ether","Acetone","Ethanol","Ethylene glycol (HOCH₂CH₂OH)"],3,"Vapor pressure falls as intermolecular attractions strengthen. Ethylene glycol has two O–H groups per molecule, so it hydrogen bonds most extensively.",["It cannot hydrogen bond to itself and is very volatile.","It has dipole–dipole forces only.","It has one O–H group, so its attractions are weaker than those of ethylene glycol.","Two O–H groups give the strongest attractions and the least evaporation."]),
("r7bc01","BB","BC","Protein techniques","1A",3,"A protein elutes at 100 kDa in size-exclusion chromatography but gives one 50 kDa band in SDS-PAGE with or without a reducing agent. The native protein is most likely:",["A dimer of identical subunits held together by noncovalent interactions","A dimer of identical subunits joined by a disulfide bond","A single 100 kDa polypeptide","A dimer of a 25 kDa and a 75 kDa subunit"],0,"Size exclusion measures the native assembly (100 kDa). SDS separates noncovalent subunits into 50 kDa chains. Because no reducing agent is needed, the subunits are not joined by a disulfide.",["SDS alone separates the two 50 kDa chains.","A disulfide-linked dimer would run at 100 kDa without the reducing agent.","A single chain would run at 100 kDa in SDS-PAGE.","This would give two bands, at 25 and 75 kDa."])]
rows=''.join(json.dumps(dict(zip(['id','section','subj','topic','cat','lvl','q','choices','answer','why','ex'],n)),ensure_ascii=False)+',\n'for n in new)
a=s.index('const SAMPLE=[');p=a+re.search(r'\n\];\n',s[a:]).start()+1;s=s[:p]+rows+s[p:]
open(P,'w',encoding='utf8').write(s)

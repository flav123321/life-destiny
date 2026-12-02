import { addLog, formatMoney, local } from '../state.js';

export const canAfford = (life, amount) => life.money >= amount;

/** Dépense si possible. Renvoie false (et ne change rien) si le solde ne suffit pas. */
export function spend(life, amount) {
  if (amount < 0 || life.money < amount) return false;
  life.money -= amount;
  return true;
}

export function earn(life, amount) {
  life.money += Math.round(amount);
}

export function takeLoan(life, amount, years) {
  if (life.age < 18) return 'Il faut avoir 18 ans pour emprunter.';
  if (years < 1 || amount <= 0) return 'Prêt invalide.';
  const max = Math.max(local(life, 5000), (life.job?.salary ?? 0) * 4);
  if (amount > max) return `La banque refuse : au maximum ${formatMoney(life, max)}.`;
  const total = Math.round(amount * (1 + 0.05 * years));
  life.loans.push({ id: `l${Date.now()}${life.loans.length}`, amount: total, yearsLeft: years, yearly: Math.ceil(total / years) });
  life.money += amount;
  return `J'ai emprunté ${formatMoney(life, amount)} sur ${years} an${years > 1 ? 's' : ''}.`;
}

export function moneyYearly(life) {
  for (const loan of life.loans) {
    const pay = Math.min(loan.yearly, loan.amount);
    life.money -= pay;
    loan.amount -= pay;
    loan.yearsLeft -= 1;
    if (loan.amount <= 0 || loan.yearsLeft <= 0) {
      if (loan.amount > 0) { life.money -= loan.amount; loan.amount = 0; }
      addLog(life, "J'ai fini de rembourser un prêt.");
    }
  }
  life.loans = life.loans.filter((l) => l.amount > 0 && l.yearsLeft > 0);
}

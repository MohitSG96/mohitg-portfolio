import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAREER_YEAR_MONTHS,
  EXPERIENCE,
  IMPACT_COMPARISONS,
  IMPACT_FILTERS,
  PERSONAL_PROJECTS,
  PORTFOLIO_CATALOG,
  SKILLS_MATRIX_DATA,
  STACK_MATRIX,
} from './portfolio-data';
import {
  buildCatalogCsv,
  countShippedCells,
  filterAndSortCatalog,
  sortImpactComparisons,
  sumCareerMonthsByCompany,
  sumSkillGroup,
  validateSkillInventory,
} from './portfolio-logic';

const REMOVED_SKILLS = ['AWS EKS', 'EKS', 'Docker', 'Kubernetes', 'Terraform', 'Argo CD', 'SQLAlchemy'];

test('skill matrix groupings all sum exactly to 43 and exclude removed skills', () => {
  assert.equal(SKILLS_MATRIX_DATA.total, 43);
  assert.equal(sumSkillGroup(SKILLS_MATRIX_DATA.domain), SKILLS_MATRIX_DATA.total);
  assert.equal(sumSkillGroup(SKILLS_MATRIX_DATA.category), SKILLS_MATRIX_DATA.total);
  assert.equal(sumSkillGroup(SKILLS_MATRIX_DATA.focus), SKILLS_MATRIX_DATA.total);
  assert.equal(validateSkillInventory(SKILLS_MATRIX_DATA.domain), true);
  assert.equal(validateSkillInventory(SKILLS_MATRIX_DATA.category), true);
  assert.equal(validateSkillInventory(SKILLS_MATRIX_DATA.focus), true);

  const allItems = SKILLS_MATRIX_DATA.domain.flatMap((g) => g.items);
  for (const removed of REMOVED_SKILLS) {
    assert.ok(!allItems.includes(removed), `Expected removed skill "${removed}" to be absent`);
  }
  assert.equal(SKILLS_MATRIX_DATA.domain[0].name, 'Frontend');
  assert.ok(SKILLS_MATRIX_DATA.domain[1].items.includes('Express.js'));
});

test('career months per year match experience totals exactly', () => {
  const totals = sumCareerMonthsByCompany(CAREER_YEAR_MONTHS.years);
  const byId = Object.fromEntries(EXPERIENCE.map((e) => [e.id, e.months]));
  assert.equal(totals.nativebyte, byId.nativebyte);
  assert.equal(totals.hybrowlabs, byId.hybrowlabs);
  assert.equal(totals.neolotex, byId.neolotex);
  assert.equal(totals.total, 84);
});

test('company impact outcomes exclude AnchorLane and sort accurately', () => {
  assert.ok(!IMPACT_COMPARISONS.some((c) => c.id.includes('anchorlane')));
  assert.equal('Anchorlane' in IMPACT_FILTERS, false);
  assert.equal('AnchorLane' in IMPACT_FILTERS, false);

  const byReduction = sortImpactComparisons(IMPACT_COMPARISONS, 'reduction');
  assert.equal(byReduction[0].id, 'terrapay-table');
  assert.equal(byReduction[byReduction.length - 1].id, 'terrapay-api');

  const byAfter = sortImpactComparisons(IMPACT_COMPARISONS, 'after');
  assert.equal(byAfter[0].id, 'terrapay-table');
  assert.equal(byAfter[1].id, 'hybrowlabs-docs');
});

test('personal projects contain 4 ongoing builds not yet completely shipped', () => {
  assert.deepEqual(
    PERSONAL_PROJECTS.map((p) => p.name),
    [
      'Nirix',
      'Nirix Gym Dashboard (Upcoming)',
      'School Management System',
      'AnchorLane',
    ]
  );
  for (const proj of PERSONAL_PROJECTS) {
    assert.match(proj.status, /Ongoing/i);
    assert.match(proj.status, /not yet/i);
  }
});

test('stack matrix marks NeoloteX CI/CD and Testing shipped and avoids no-CI/CD copy for Hybrowlabs', () => {
  const all = countShippedCells(STACK_MATRIX.rows, 0);
  const shipped = countShippedCells(STACK_MATRIX.rows, 2);
  assert.equal(all.total, 60);
  assert.ok(shipped.matching > 0 && shipped.matching < 60);

  const ciRow = STACK_MATRIX.rows.find((r) => r.skill.includes('CI/CD'));
  const testRow = STACK_MATRIX.rows.find((r) => r.skill.includes('Testing'));
  assert.ok(ciRow);
  assert.ok(testRow);
  assert.equal(ciRow.levels[0], 2); // NeoloteX CI/CD
  assert.equal(testRow.levels[0], 2); // NeoloteX 80+ tests
  assert.equal(testRow.levels[1], 2); // Hybrowlabs 80%+ tests

  const hybrowNotes = STACK_MATRIX.rows.map((r) => r.notes[1]).join(' ');
  assert.equal(/no ci\/cd|not used ci\/cd/i.test(hybrowNotes), false);
});

test('catalog separates 14 Company Work from 4 Personal Project (Ongoing) cleanly', () => {
  const company = filterAndSortCatalog(PORTFOLIO_CATALOG, {
    query: '',
    category: 'Company Work',
    sortCol: 'name',
    sortDir: 'asc',
  });
  const personal = filterAndSortCatalog(PORTFOLIO_CATALOG, {
    query: '',
    category: 'Personal Project (Ongoing)',
    sortCol: 'name',
    sortDir: 'asc',
  });
  assert.equal(company.length, 14);
  assert.equal(company.filter((c) => c.org === 'Nativebyte Softwares LLP').length, 10);
  assert.equal(personal.length, 4);
  assert.deepEqual(
    personal.map((p) => p.name),
    [
      'AnchorLane',
      'Nirix',
      'Nirix Gym Dashboard (Upcoming)',
      'School Management System',
    ]
  );

  const nirix = filterAndSortCatalog(PORTFOLIO_CATALOG, {
    query: 'nirix',
    category: 'All',
    sortCol: 'name',
    sortDir: 'asc',
  });
  const csv = buildCatalogCsv(nirix);
  const lines = csv.split('\n');
  assert.equal(lines.length, 3); // header + Nirix + Nirix Gym Dashboard
  assert.ok(lines[0].startsWith('Project,Organisation,Category'));
  assert.ok(csv.includes('"Nirix"'));
  assert.ok(csv.includes('"Nirix Gym Dashboard (Upcoming)"'));
});

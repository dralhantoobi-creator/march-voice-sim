# Automated tests

These run on every push and pull request (GitHub Actions → *tests*), and a failure stops a broken change going unnoticed.

| File | What it checks |
| --- | --- |
| `test_guided.py` | All 59 cases played to the end by an expert, three ways: tapping, English voice and Arabic voice. Each must survive, score 100 and raise no error. |
| `test_unguided.py` | Unguided mode. A correct run scores 100 on all 31 supported cases, 30 random actions per case never crash, bad targets are handled, and unsupported cases fall back to guided. |
| `test_assessment.py` | The five-station unguided assessment. The score stays hidden, a competency record is produced, and history is saved. |
| `test_dashboard.py` | The instructor dashboard in English and Arabic: every tab, the drill-down, attention flags and phone width. |
| `test_practice_plan.py` | The practice plan names the weakest MARCH step and suggests a case that trains it, names a repeated mistake, and exports the next review to the calendar. |
| `test_accessibility.py` | No serious or critical accessibility problems (axe-core) on the main screen, during a run, in every panel, on the score and in the report. Checked in English and Arabic, light and dark mode. |
| `test_layout.py` | Nothing runs off a 375 px phone screen, in English or Arabic, on the main page and the main panels. |
| `test_instructor_link.py` | The live instructor link through the relay. The instructor sees the trainee's state, and a re-bleed, a message and a pause reach the trainee. |
| `test_class_accounts.py` | The full class-account flow against the real server code: admin, instructor, class code, consent, sending, self-deletion, deleting a trainee and the Arabic audit log. |
| `server/accounts.test.mjs` | The class server on its own (34 checks): access between instructors, consent, deletion, code changes, revoked keys, expiry and the audit log. |

`support/oracle.js` is the expert who answers guided cases. `support/free_policy.js` is the correct unguided run. `support/relay.py` stands in for the instructor-link relay.

## Run them yourself
```
pip install -r tests/requirements.txt && python -m playwright install chromium
cd tests/server && npm install && npm test && cd ../..
python -m pytest            # about 4 minutes
python -m pytest -k layout  # one area
```

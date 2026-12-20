# RoleSync Demo Data Report

**Status:** Not seeded yet

No cloud write has been verified. Run the generator only after configuring an Atlas `MONGODB_URI` and confirming the target database.

```bash
cd backend
python -m scripts.seed_demo_data --dry-run
python -m scripts.seed_demo_data
python -m scripts.seed_demo_data --reset-demo
```

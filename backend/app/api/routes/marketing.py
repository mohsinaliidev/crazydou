from fastapi import APIRouter

from app.schemas.marketing import MarketingWorkspace

router = APIRouter(tags=["marketing"])


@router.get("/marketing/workspace", response_model=MarketingWorkspace)
def get_marketing_workspace() -> MarketingWorkspace:
    # Phase 3 scaffold: no credentials or provider API tokens are exposed here.
    # Real integrations should be resolved server-side by connection id.
    return MarketingWorkspace(
        social_accounts=[],
        competitors=[],
        calendar=[],
        campaigns=[],
        brand={
            "name": "Crazydou",
            "voice": "Precise, capable, direct, and calmly ambitious.",
            "audience": "Marketing, SEO, growth, and operations teams adopting AI workflows.",
            "colors": ["#7c3aed", "#2563eb", "#0891b2", "#16a34a"],
            "fonts": ["Geist", "Geist Mono"],
            "rules": ["Use concrete workflow examples.", "Never promise rankings or guaranteed ROAS."],
        },
        reports=[],
        weekly_reach=[],
        engagement_trend=[],
        audience_activity=[],
    )

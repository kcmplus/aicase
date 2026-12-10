"""Trusted template revisions shared with the local storefront renderer."""
import json
from pathlib import Path

ASSET_ROOT = Path(__file__).resolve().parents[2] / 'frontend/storefront'
PHONE_TEMPLATES = json.loads((ASSET_ROOT / 'assets/phone-templates/templates.json').read_text())
SUPPLIER_PRINT_PROFILE = json.loads((ASSET_ROOT / 'assets/phone-templates/supplier-print-profile.json').read_text())


def supplier_print_profile(order, dispatch):
    profile = SUPPLIER_PRINT_PROFILE
    if (dispatch.transport == 'supplier' and order.model_name == profile['model']
            and order.case_material == profile['caseMaterial']):
        return profile
    return None


def bundled_template(model, template_id=None):
    return next((t for t in reversed(PHONE_TEMPLATES) if t['model'] == model and
                    (template_id is None or t['id'] == template_id)), None)


def template_for(model, template_id=None):
    bundled = bundled_template(model, template_id)
    if bundled:
        return bundled
    from .store_catalog import available_stocks, stock_template
    for stock in available_stocks().filter(product__phone_model__name=model).order_by('pk'):
        template = stock_template(stock)
        if template_id is None or template['id'] == template_id:
            return template
    return None

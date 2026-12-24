#!/usr/bin/env python3
"""Confere quais ferramentas a trava segura e quais deixa passar."""
import json, os, re, subprocess, sys
raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cfg = json.load(open(os.path.join(raiz, "hooks/hooks.json"), encoding="utf-8"))["hooks"]
repo = json.load(open(os.path.join(raiz, ".claude/settings.json"), encoding="utf-8"))["hooks"]
regra = cfg["PreToolUse"][0]
SEGURA = """mcp__Gmail__send_message mcp__Gmail__reply mcp__Gmail__forward mcp__Gmail_204347f3__send_message
mcp__plugin_x_slack__slack_send_message mcp__slack__slack_schedule_message mcp__ClickUp__clickup_send_chat_message
mcp__ClickUp__clickup_create_comment mcp__ClickUp__clickup_create_task_comment mcp__ClickUp__clickup_update_comment
mcp__Google_Drive__share_file mcp__Granola__share_meeting mcp__Gamma__update_gamma_sharing mcp__Gamma__update_folder_sharing
mcp__Google_Calendar__create_event mcp__Google_Calendar__update_event mcp__Google_Calendar__delete_event mcp__Google_Calendar__respond_to_event
mcp__meta__create_campaign mcp__meta__update_ad_set mcp__meta__meta_activate_campaign mcp__google-ads__update_campaign_budget
mcp__insta__publish_post mcp__buffer__schedule_post mcp__woop__publish-post mcp__stripe__create_charge mcp__x__boost_post""".split()
LIVRE = """mcp__Gmail__create_draft mcp__Gmail__search_threads mcp__Gmail__get_message mcp__ClickUp__clickup_create_task
mcp__ClickUp__clickup_get_chat_message_replies mcp__ClickUp__clickup_get_task_comments mcp__Supabase__get_publishable_keys
mcp__Google_Drive__list_shared_drives mcp__Google_Drive__get_shared_drive_metadata mcp__Google_Drive__read_file_content
mcp__Google_Calendar__list_events mcp__Google_Calendar__suggest_time mcp__claude-artifacts__publish_version
mcp__claude-artifacts__read_shared_artifact mcp__claude-code-remote__send_later mcp__meta__get_campaigns mcp__meta__list_ads
mcp__Google_Sheets__get_values Read Write Bash Agent""".split()
rx = re.compile(regra["matcher"])
falhas = [f"não segurou: {n}" for n in SEGURA if not rx.search(n)] + [f"segurou à toa: {n}" for n in LIVRE if rx.search(n)]
saida = subprocess.run(["sh", "-c", regra["hooks"][0]["command"]], input="{}", capture_output=True, text=True).stdout
if json.loads(saida)["hookSpecificOutput"]["permissionDecision"] != "ask":
    falhas.append("a resposta da trava não pede confirmação")
if cfg != repo:
    falhas.append("hooks/hooks.json e .claude/settings.json estão diferentes")
print("\n".join(falhas) or f"Travas: {len(SEGURA)} ações seguras e {len(LIVRE)} livres, como esperado.")
sys.exit(bool(falhas))

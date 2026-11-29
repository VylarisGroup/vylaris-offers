<?php
/** «Heute zu tun»: offene Punkte für das Dashboard (überfällig, bald ablaufend, unbeantwortet …). */
declare(strict_types=1);

final class TodoService
{
    /** @return list<array{icon:string,tone:string,label:string,count:int,detail:string,href:string}> */
    public static function items(): array
    {
        $out = [];
        $add = static function (string $icon, string $tone, string $label, int $count, string $detail, string $href) use (&$out): void {
            if ($count > 0) {
                $out[] = compact('icon', 'tone', 'label', 'count', 'detail', 'href');
            }
        };

        $od = DB::one("SELECT COUNT(*) n, MIN(due_date) oldest, COALESCE(SUM(" . InvoiceService::OPEN_SQL . "),0) open_sum FROM invoices i WHERE i.status = 'sent' AND i.kind <> 'credit' AND i.due_date < CURDATE()");
        $add('bx-error-circle', 'rose', 'Überfällige Rechnungen', (int) ($od['n'] ?? 0),
            money((float) ($od['open_sum'] ?? 0)) . ' offen · älteste seit ' . fmt_date((string) ($od['oldest'] ?? '')), 'admin/invoices?status=overdue');

        $soon = DB::all("SELECT o.number, o.valid_until FROM offers o WHERE o.status = 'open' AND o.valid_until IS NOT NULL AND o.valid_until >= CURDATE() AND o.valid_until <= DATE_ADD(CURDATE(), INTERVAL 7 DAY) ORDER BY o.valid_until, o.id LIMIT 50");
        $add('bx-timer', 'amber', 'Offerten laufen bald ab', count($soon),
            implode(' · ', array_map(static fn($r) => $r['number'] . ' (' . fmt_date($r['valid_until']) . ')', array_slice($soon, 0, 3))) . (count($soon) > 3 ? ' …' : ''), 'admin/offers?status=open');

        $viewed = (int) DB::val("SELECT COUNT(*) FROM offers WHERE status = 'open' AND viewed_at IS NOT NULL AND viewed_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) AND (valid_until IS NULL OR valid_until >= CURDATE())");
        $add('bx-show', 'sky', 'Geöffnet, noch ohne Antwort', $viewed, 'Zeit für ein kurzes Nachfassen beim Kunden', 'admin/offers?status=open');

        $new = (int) DB::val("SELECT COUNT(*) FROM orders WHERE status = 'new'");
        $unassigned = (int) DB::val("SELECT COUNT(*) FROM orders WHERE status = 'new' AND responsible_id IS NULL");
        $add('bx-package', 'brand', 'Neue Aufträge', $new, $unassigned ? $unassigned . ' ohne Zuständigkeit' : 'alle zugewiesen', 'admin/orders?status=new');

        $add('bx-message-square-dots', 'brand', 'Ungelesene Kundennachrichten', PortalMessage::unreadForTeam(), 'Aus dem Kundenportal', 'admin/messages');
        $add('bx-envelope-open', 'brand', 'Neue Anfragen', InquiryService::newCount(), 'Über das Kontaktformular', 'admin/inquiries');

        $drafts = (int) DB::val("SELECT COUNT(*) FROM invoices WHERE status = 'draft'");
        $add('bx-edit-alt', 'slate', 'Rechnungsentwürfe', $drafts, 'Noch nicht versendet', 'admin/invoices?status=draft');

        return $out;
    }
}

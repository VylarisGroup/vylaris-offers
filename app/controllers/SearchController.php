<?php
declare(strict_types=1);

/** Globale Suche für die Befehlspalette (Strg+K): Kunden, Offerten, Aufträge, Rechnungen. */
final class SearchController
{
    public function query(): void
    {
        Auth::requireUser();
        $q = input_str('q', 80);
        if (mb_strlen($q) < 2) {
            json_response(['ok' => true, 'groups' => []]);
        }
        $groups = [];

        $p = [];
        $w = search_clause(['c.company', 'c.first_name', 'c.last_name', 'c.email', 'c.customer_no', 'c.city', "CONCAT(c.first_name, ' ', c.last_name)"], $q, $p);
        $rows = DB::all("SELECT c.* FROM customers c WHERE c.anonymized_at IS NULL AND $w ORDER BY COALESCE(NULLIF(c.company,''), c.last_name) LIMIT 5", $p);
        $groups[] = ['key' => 'customers', 'label' => 'Kunden', 'icon' => 'bx-user-pin', 'items' => array_map(static fn($c) => [
            'title' => customer_name($c),
            'sub'   => trim(($c['customer_no'] ?? '') . ' · ' . trim(($c['zip'] ?? '') . ' ' . ($c['city'] ?? '')), ' ·'),
            'url'   => url('admin/customers/' . $c['id']),
        ], $rows)];

        $docs = [
            ['offers', 'Offerten', 'bx-file', 'o', 'admin/offers/', ['o.number', 'o.title', 'c.company', 'c.last_name', 'c.first_name']],
            ['orders', 'Aufträge', 'bx-package', 'o', 'admin/orders/', ['o.number', 'o.title', 'c.company', 'c.last_name', 'o.tracking_number']],
            ['invoices', 'Rechnungen', 'bx-receipt', 'i', 'admin/invoices/', ['i.number', 'i.title', 'c.company', 'c.last_name', 'c.first_name']],
        ];
        foreach ($docs as [$table, $label, $icon, $a, $path, $cols]) {
            $p = [];
            $w = search_clause($cols, $q, $p);
            $rows = DB::all("SELECT $a.id, $a.number, $a.title, $a.status, c.company, c.first_name, c.last_name FROM $table $a JOIN customers c ON c.id = $a.customer_id WHERE $w ORDER BY $a.id DESC LIMIT 5", $p);
            $groups[] = ['key' => $table, 'label' => $label, 'icon' => $icon, 'items' => array_map(static fn($r) => [
                'title' => (string) $r['number'] . ' · ' . (string) $r['title'],
                'sub'   => customer_name($r),
                'url'   => url($path . $r['id']),
            ], $rows)];
        }
        json_response(['ok' => true, 'groups' => array_values(array_filter($groups, static fn($g) => $g['items']))]);
    }
}

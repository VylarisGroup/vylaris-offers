<?php
declare(strict_types=1);

/** CSV-Export der aktuell gefilterten Listen (Offerten, Aufträge, Rechnungen, Kunden). */
final class ListExportController
{
    public static function button(string $type, string $status = '', string $q = ''): string
    {
        if (!Auth::user() || ($type === 'customers' && Auth::user()['role'] !== 'admin')) {
            return '';
        }
        $qs = http_build_query(array_filter(['status' => $status, 'q' => $q]));
        return '<a href="' . e(url('admin/export/' . $type . ($qs ? '?' . $qs : ''))) . '" class="btn btn-secondary" data-tip="Aktuelle Ansicht als CSV (Excel) herunterladen"><i class="bx bx-download"></i>CSV</a>';
    }

    public function export(string $type): void
    {
        $user = $type === 'customers' ? Auth::requireAdmin() : Auth::requireUser();
        $status = input_str('status', 20);
        $q = input_str('q', 100);
        $n = static fn($v) => number_format((float) $v, 2, '.', '');
        $stamp = date('Ymd');
        $where = ['1=1'];
        $p = [];

        switch ($type) {
            case 'offers':
                if (isset(Status::OFFER[$status])) {
                    $where[] = 'o.status = :status';
                    $p[':status'] = $status;
                }
                if ($q !== '') {
                    $where[] = search_clause(['o.number', 'o.title', 'c.company', 'c.last_name', 'c.first_name'], $q, $p);
                }
                $rows = [];
                foreach (DB::all('SELECT o.*, c.company, c.first_name, c.last_name, c.customer_no FROM offers o JOIN customers c ON c.id = o.customer_id WHERE ' . implode(' AND ', $where) . ' ORDER BY o.created_at DESC', $p) as $r) {
                    $rows[] = [$r['number'], substr((string) $r['created_at'], 0, 10), customer_name($r), $r['customer_no'], $r['title'], Status::label('offer', $r['status']), $r['valid_until'], $r['currency'], $n($r['net_total']), $n($r['tax_total']), $n($r['total'])];
                }
                $this->done($user, $type, count($rows));
                ReportService::sendCsv("offerten-$stamp.csv", ['Nummer', 'Datum', 'Kunde', 'Kunden-Nr.', 'Titel', 'Status', 'Gültig bis', 'Währung', 'Netto', 'Steuer', 'Total'], $rows);
            case 'orders':
                if ($status === 'active') {
                    $where[] = "o.status IN ('new','in_progress','fulfilled')";
                } elseif (isset(Status::ORDER[$status])) {
                    $where[] = 'o.status = :status';
                    $p[':status'] = $status;
                }
                if ($q !== '') {
                    $where[] = search_clause(['o.number', 'o.title', 'c.company', 'c.last_name', 'o.tracking_number'], $q, $p);
                }
                $rows = [];
                foreach (DB::all('SELECT o.*, c.company, c.first_name, c.last_name, c.customer_no FROM orders o JOIN customers c ON c.id = o.customer_id WHERE ' . implode(' AND ', $where) . ' ORDER BY o.created_at DESC', $p) as $r) {
                    $rows[] = [$r['number'], substr((string) $r['created_at'], 0, 10), customer_name($r), $r['customer_no'], $r['title'], Status::label('order', $r['status'], $r['area_type'] ?? null), $r['currency'], $n($r['net_total']), $n($r['tax_total']), $n($r['total']), $r['tracking_number']];
                }
                $this->done($user, $type, count($rows));
                ReportService::sendCsv("auftraege-$stamp.csv", ['Nummer', 'Datum', 'Kunde', 'Kunden-Nr.', 'Titel', 'Status', 'Währung', 'Netto', 'Steuer', 'Total', 'Sendungsnummer'], $rows);
            case 'invoices':
                if ($status === 'overdue') {
                    $where[] = "i.status = 'sent' AND i.due_date < CURDATE()";
                } elseif ($status === 'sent') {
                    $where[] = "i.status = 'sent' AND i.due_date >= CURDATE()";
                } elseif (isset(Status::INVOICE[$status])) {
                    $where[] = 'i.status = :status';
                    $p[':status'] = $status;
                }
                if ($q !== '') {
                    $where[] = search_clause(['i.number', 'i.title', 'c.company', 'c.last_name', 'c.first_name'], $q, $p);
                }
                $rows = [];
                foreach (DB::all('SELECT i.*, c.company, c.first_name, c.last_name, c.customer_no FROM invoices i JOIN customers c ON c.id = i.customer_id WHERE ' . implode(' AND ', $where) . ' ORDER BY i.issue_date DESC, i.id DESC', $p) as $r) {
                    $rows[] = [$r['number'], $r['kind'] === 'credit' ? 'Gutschrift' : ($r['kind'] === 'advance' ? 'Anzahlung' : 'Rechnung'), $r['issue_date'], $r['due_date'], Status::label('invoice', $r['status']), customer_name($r), $r['customer_no'], $r['title'], $r['currency'], $n($r['net_total']), $n($r['tax_total']), $n($r['total'])];
                }
                $this->done($user, $type, count($rows));
                ReportService::sendCsv("rechnungen-$stamp.csv", ['Nummer', 'Art', 'Rechnungsdatum', 'Fällig', 'Status', 'Kunde', 'Kunden-Nr.', 'Titel', 'Währung', 'Netto', 'Steuer', 'Total'], $rows);
            case 'customers':
                if ($q !== '') {
                    $where = [search_clause(['c.company', 'c.first_name', 'c.last_name', 'c.email', 'c.customer_no', 'c.city', "CONCAT(c.first_name, ' ', c.last_name)"], $q, $p)];
                }
                $rows = [];
                foreach (DB::all('SELECT c.* FROM customers c WHERE ' . implode(' AND ', $where) . ' ORDER BY c.customer_no', $p) as $r) {
                    $rows[] = [$r['customer_no'], $r['company'], $r['salutation'], $r['first_name'], $r['last_name'], $r['email'], $r['phone'], $r['street'], $r['zip'], $r['city'], $r['country'], $r['vat_id']];
                }
                $this->done($user, $type, count($rows));
                ReportService::sendCsv("kunden-$stamp.csv", ['Kunden-Nr.', 'Firma', 'Anrede', 'Vorname', 'Nachname', 'E-Mail', 'Telefon', 'Strasse', 'PLZ', 'Ort', 'Land', 'UID'], $rows);
        }
        throw new HttpException(404, 'Unbekannter Export.');
    }

    private function done(array $user, string $type, int $count): void
    {
        Audit::log('export', "Liste $type · $count Zeilen", null, null, $user);
    }
}

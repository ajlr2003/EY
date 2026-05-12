/**
 * EngagementTable.jsx
 *
 * Project:     EY InfroneX Strategic Engagement Dashboard
 * Description: Main engagement listing table shown on the Client Selection page.
 *              Displays all client engagements with filterable tabs (All / Active /
 *              Pending), sortable column headers, row-level checkboxes, and a
 *              paginated footer.
 *
 * Data:
 *   Reads from `src/data/mockData.js` → `engagements` array.
 *   In production this would be replaced by an API call.
 */

import { useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { engagements } from '../../data/mockData';
import StatusBadge from '../common/StatusBadge';
import InitialsAvatar from '../common/InitialsAvatar';
import styles from './EngagementTable.module.css';

const tabs = ['All Engagements', 'Active Delivery', 'Pending Review'];

export default function EngagementTable() {
  const [activeTab, setActiveTab] = useState('All Engagements');
  const [selectedRows, setSelectedRows] = useState(new Set());
  const [currentPage, setCurrentPage] = useState(1);

  const toggleRow = (id) => {
    const next = new Set(selectedRows);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedRows(next);
  };

  const filteredData =
    activeTab === 'All Engagements'
      ? engagements
      : activeTab === 'Active Delivery'
      ? engagements.filter((e) => e.status === 'active')
      : engagements.filter((e) => e.status === 'pending');

  return (
    <div className="flex flex-col" style={{ gap: '20px' }}>

      {/* ── Section heading ── */}
      <div>
        <h1 className={styles.heading}>Strategic Engagement Overview</h1>
        <p className={styles.subheading}>
          Select an engagement to access AI-driven insights and delivery acceleration tools.
        </p>
      </div>

      {/* ── Table card ── */}
      <div className={`${styles.card} card-glow`}>

        {/* ── Tabs bar ── */}
        <div className={styles.tabBar}>
          {tabs.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`${styles.tab} ${isActive ? styles.tabActive : ''}`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* ── Table ── */}
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr className={styles.th}>
                {/* Checkbox col */}
                <th className={`${styles.th} ${styles.thCheck}`}>
                  <input
                    type="checkbox"
                    className={styles.checkbox}
                    onChange={() => {}}
                  />
                </th>
                <th className={styles.th}>
                  <button className={styles.thSortBtn}>
                    Client Engagement <ChevronDown size={11} />
                  </button>
                </th>
                <th className={styles.th}>
                  <span className={styles.thLabel}>Industry Sector</span>
                </th>
                <th className={styles.th}>
                  <span className={styles.thLabel}>Geographic Region</span>
                </th>
                <th className={styles.th}>
                  <span className={styles.thLabel}>Engagement Lead</span>
                </th>
                <th className={styles.th}>
                  <button className={styles.thSortBtn}>
                    Last Auto-Sync <ChevronDown size={11} />
                  </button>
                </th>
                <th className={styles.th}>
                  <span className={styles.thLabel}>Delivery Status</span>
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredData.map((row, idx) => (
                <tr
                  key={row.id}
                  className={`${styles.row} ${
                    selectedRows.has(row.id) ? styles.rowSelected : styles.rowDefault
                  }`}
                  style={{ borderBottom: idx < filteredData.length - 1 ? '1px solid #F3F4F6' : 'none' }}
                  onClick={() => toggleRow(row.id)}
                >
                  <td className={styles.tdCheck}>
                    <input
                      type="checkbox"
                      className={styles.checkbox}
                      checked={selectedRows.has(row.id)}
                      onChange={() => toggleRow(row.id)}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </td>

                  <td className={styles.td}>
                    <div className={styles.clientCell}>
                      <InitialsAvatar initials={row.initials} colorClass={row.initialsColor} size="md" />
                      <span className={styles.clientName}>{row.clientName}</span>
                    </div>
                  </td>

                  <td className={`${styles.td} ${styles.tdText}`}>{row.industry}</td>
                  <td className={`${styles.td} ${styles.tdText}`}>{row.region}</td>

                  <td className={styles.td}>
                    <div className={styles.leadCell}>
                      <div className={`${styles.leadAvatar} ${row.lead.color}`}>
                        <span className={styles.leadInitials}>{row.lead.initials}</span>
                      </div>
                      <span className={styles.leadName}>{row.lead.name}</span>
                    </div>
                  </td>

                  <td className={`${styles.td} ${styles.tdText}`}>{row.lastSync}</td>
                  <td className={styles.td}><StatusBadge status={row.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ── Pagination footer ── */}
        <div className={styles.pagination}>
          <span className={styles.paginationLabel}>
            Showing 1 to 4 of 24 strategic engagements
          </span>
          <div className={styles.paginationControls}>
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className={styles.pageBtn}
            >
              <ChevronLeft size={13} />
            </button>
            {[1, 2, 3].map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`${styles.pageBtn} ${currentPage === page ? styles.pageBtnActive : ''}`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage((p) => Math.min(3, p + 1))}
              className={styles.pageBtn}
            >
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

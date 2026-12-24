import { StyleSheet } from 'react-native';
import type { AwayReport } from '../game/session';
import { formatAmount, formatDuration } from './format';
import { Appear, Overlay, PrimaryButton } from './panels';
import { C, display } from './theme';
import { Txt } from './Txt';

interface WelcomeDialogProps {
  report: AwayReport;
  onClose: () => void;
}

/** Ce s-a întâmplat în colonie cât jucătorul a lipsit. */
export function WelcomeDialog({ report, onClose }: WelcomeDialogProps) {
  const waiting = report.gathered.minus(report.sold);
  return (
    <Overlay>
      <Appear scale={0.96} style={styles.dialog}>
        <Txt style={styles.title} accessibilityRole="header">
          Welcome back
        </Txt>
        <Txt style={styles.p}>
          While you were away ({formatDuration(report.seconds)}), the core gathered <Txt style={styles.strong}>{formatAmount(report.gathered)}</Txt>.
        </Txt>
        {report.sold.gt(0) && (
          <Txt style={styles.p}>
            It released {formatAmount(report.sold)} right away: <Txt style={styles.strong}>+{formatAmount(report.earned)} Stellar Energy</Txt>.
          </Txt>
        )}
        {report.starlight.gte(1) && (
          <Txt style={styles.p}>
            Your outposts sent <Txt style={styles.starlight}>+{formatAmount(report.starlight)} Starlight</Txt>.
          </Txt>
        )}
        {report.sap.gte(1) && (
          <Txt style={styles.p}>
            Your agents gathered <Txt style={styles.sap}>+{formatAmount(report.sap)} Sap</Txt>.
          </Txt>
        )}
        {waiting.gte(1) && <Txt style={[styles.p, styles.small]}>{formatAmount(waiting)} more is waiting in storage.</Txt>}
        {report.lost.gte(1) && (
          <Txt style={[styles.p, styles.small]}>{formatAmount(report.lost)} was lost because storage was full. Storage perks hold more.</Txt>
        )}
        <PrimaryButton label="Continue" onPress={onClose} />
      </Appear>
    </Overlay>
  );
}

const styles = StyleSheet.create({
  dialog: {
    width: '100%',
    maxWidth: 360,
    paddingTop: 22,
    paddingHorizontal: 20,
    paddingBottom: 18,
    borderWidth: 1,
    borderColor: C.steel2,
    borderRadius: 16,
    backgroundColor: C.hull,
    boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)',
  },
  title: { ...display(21.6, 700), marginBottom: 12, textAlign: 'center' },
  p: { fontSize: 16, lineHeight: 22.4, marginBottom: 12, textAlign: 'center' },
  strong: { fontWeight: '700', color: C.amber2 },
  starlight: { fontWeight: '700', color: C.starlight },
  sap: { fontWeight: '700', color: C.sap },
  small: { fontSize: 13.6, lineHeight: 19, color: C.textDim },
});

import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Button } from './button';
import { EMAIL_CODE_LENGTH, verifyEmailCode } from '@/lib/auth-email-code';
import { useFinishAccess } from '@/lib/after-access';
import { signedInDestination } from '@/lib/auth-destination';
import { Colors } from '@/lib/colors';
import { rememberSignIn } from '@/lib/last-sign-in';
import { withSessionLock } from '@/lib/session-queue';
import { track } from '@/lib/analytics';
import { Radius } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

export function EmailCodeForm({ email, role, onResend }: {
  email: string; role: 'foodie' | 'fondero'; onResend: () => Promise<boolean>;
}) {
  const finishAccess = useFinishAccess();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [retryAt, setRetryAt] = useState(() => Date.now() + 60000);
  const [remaining, setRemaining] = useState(60);
  const pending = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  useEffect(() => {
    const update = () => setRemaining(Math.max(0, Math.ceil((retryAt - Date.now()) / 1000)));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [retryAt]);

  const verify = async () => {
    if (pending.current || code.length !== EMAIL_CODE_LENGTH) return;
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      await withSessionLock(async () => {
        const session = await verifyEmailCode(email, code);
        track('sign_in', { method: 'email' });
        await rememberSignIn('email', email).catch(() => {});
        const destination = await signedInDestination(session, role);
        if (mounted.current) finishAccess(destination);
      });
    } catch (reason) {
      if (mounted.current) setError(reason instanceof Error ? reason.message : 'Inténtalo de nuevo.');
    } finally {
      pending.current = false;
      if (mounted.current) setBusy(false);
    }
  };
  const resend = async () => {
    if (pending.current || remaining) return;
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      if (!await onResend()) throw new Error('No se envió el correo.');
      if (mounted.current) { setCode(''); setRetryAt(Date.now() + 60000); }
    } catch {
      if (mounted.current) setError('No pudimos reenviar el correo. Inténtalo de nuevo.');
    } finally {
      pending.current = false;
      if (mounted.current) setBusy(false);
    }
  };
  return <View style={s.form}>
    <Text style={s.label}>{noWidow('Código del correo')}</Text>
    <TextInput value={code} onChangeText={(value) => { setCode(value.replace(/\D/g, '').slice(0, EMAIL_CODE_LENGTH)); setError(''); }}
      style={s.input} keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="one-time-code"
      maxLength={EMAIL_CODE_LENGTH} editable={!busy} accessibilityLabel={`Código de ${EMAIL_CODE_LENGTH} dígitos`} onSubmitEditing={verify} />
    {error ? <Text accessibilityRole="alert" style={s.error}>{noWidow(error)}</Text> : null}
    <Button label="Entrar" dark busy={busy} disabled={code.length !== EMAIL_CODE_LENGTH} onPress={verify} style={s.button} />
    <TouchableOpacity activeOpacity={0.7} onPress={resend} disabled={busy || remaining > 0} accessibilityRole="button"
      accessibilityState={{ disabled: busy || remaining > 0 }} style={s.resend}>
      <Text style={s.hint}>{noWidow(remaining ? `Reenviar en ${remaining} s` : 'Reenviar código')}</Text>
    </TouchableOpacity>
  </View>;
}
const s = StyleSheet.create({
  form: { alignSelf: 'stretch', marginTop: 16 },
  label: { fontSize: 13, lineHeight: 18, color: '#fff', marginBottom: 6 },
  input: { minHeight: 50, borderRadius: Radius.control, borderCurve: 'continuous', borderWidth: 1, borderColor: 'rgba(255,255,255,0.20)', paddingHorizontal: 16, fontSize: 22, color: '#fff', backgroundColor: 'rgba(0,0,0,0.28)' },
  button: { marginTop: 8 },
  error: { color: Colors.dangerDark, marginTop: 8, fontSize: 13, lineHeight: 18 },
  resend: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  hint: { color: Colors.textSecondaryDark, fontSize: 13, lineHeight: 18 },
});
